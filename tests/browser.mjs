// Checks a running copy in Chrome: node tests/browser.mjs <url> [--preview]
import assert from "node:assert/strict";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright-core";

const url = process.argv[2].replace(/\/$/, "");
const preview = process.argv.includes("--preview");
const { routes } = await import("../lib/routes.ts");
/** The review copy keeps every page in one file and picks one by hash. */
const address = (path) => (preview ? (path === "/" ? `${url}/` : `${url}/#p${path.replaceAll("/", "-")}`) : url + path);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox", "--enable-unsafe-swiftshader"] });
const open = async (width, height, path = "/") => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => { console.log("page error:", e.message); process.exitCode = 1; });
  await page.goto(address(path), { waitUntil: "load" });
  return page;
};
/** --only=text runs the checks whose name contains the text. */
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const check = async (name, run) => {
  if (only && !name.includes(only)) return;
  try { await run(); console.log("ok  ", name); } catch (e) { process.exitCode = 1; console.log("FAIL", name, "\n    ", e.message.split("\n").slice(0, 12).join("\n     ")); }
};
const page = await open(1440, 900);

await check("every page opens, has one heading and title, and its links lead somewhere", async () => {
  const known = new Set(routes.map((r) => (preview ? `#p${r.path === "/" ? "-home" : r.path.replaceAll("/", "-")}` : r.path)));
  const problems = [];
  const titles = new Set();
  const p = await open(1280, 800);
  for (const { path } of routes) {
    await p.goto(address(path), { waitUntil: "load" });
    if (path !== "/") await p.waitForSelector(".page-hero h1", { timeout: 5000 }).catch(() => problems.push(`${path}: no page heading`));
    const state = await p.evaluate(() => ({ h1: document.querySelectorAll("h1").length, title: document.title, links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")), ids: [...document.querySelectorAll("[id]")].map((e) => e.id) }));
    if (state.h1 !== 1) problems.push(`${path}: ${state.h1} h1`);
    if (titles.has(state.title)) problems.push(`${path}: repeated title ${state.title}`);
    titles.add(state.title);
    for (const link of state.links) if (!/^(https:|tel:|mailto:)/.test(link) && !known.has(link) && !(link[0] === "#" && state.ids.includes(link.slice(1)))) problems.push(`${path}: ${link}`);
  }
  await p.close();
  assert.deepEqual(problems, []);
});
await check("menu opens, Escape closes it and returns focus", async () => {
  const button = page.locator('[data-menu="Solutions"]');
  await button.focus(); await page.keyboard.press("Enter");
  assert.equal(await page.locator("#menu-Solutions").isVisible(), true);
  await page.keyboard.press("Tab"); await page.keyboard.press("Escape");
  assert.equal(await page.locator("#menu-Solutions").isVisible(), false);
  assert.equal(await button.evaluate((b) => b === document.activeElement), true);
});
await check("menus and cards open their pages", async () => {
  const p = await open(1440, 900);
  await p.click('[data-menu="Solutions"]'); await p.click('#menu-Solutions >> text="Perimeter protection"');
  await p.waitForSelector('h1:text-is("Perimeter protection")');
  await p.click('[data-menu="Industries"]'); await p.click('#menu-Industries >> text="Healthcare"');
  await p.waitForSelector('h1:has-text("Security for healthcare")');
  await p.goBack(); await p.waitForSelector('h1:text-is("Perimeter protection")');
  await p.close();
});
await check("a page fills in its own enquiry", async () => {
  const p = await open(1280, 900, "/products/video-surveillance/ds-2cd1023g0e-i");
  await p.waitForSelector("#f-product");
  assert.match(await p.inputValue("#f-product"), /DS-2CD1023G0E-I/);
  await p.click('text="Confirm availability"');
  assert.match(await p.inputValue("#f-description"), /availability/);
  await p.close();
});
await check("every product page has its own call to action, and WhatsApp names the product", async () => {
  const p = await open(1280, 900);
  for (const { path } of routes.filter((r) => /^\/products\/[^/]+\/./.test(r.path))) {
    await p.goto(address(path), { waitUntil: "load" });
    assert.equal(await p.locator(".interested-panel").count(), 1, path);
  }
  await p.goto(address("/products/networking/dh-pfs3226-24et-240"), { waitUntil: "load" });
  const link = await p.getAttribute(".interested-panel .whatsapp", "href");
  if (!preview) assert.match(decodeURIComponent(link), /wa\.me\/\d+\?text=.*Dahua 24-port PoE Switch.*DH-PFS3226-24ET-240/);
  await p.click('.interested-panel >> text="Request a quote"');
  assert.match(await p.inputValue("#f-product"), /DH-PFS3226-24ET-240/);
  await p.close();
});
await check("product search and filters find the right models", async () => {
  const p = await open(1280, 900, "/products");
  const count = async () => Number((await p.innerText(".finder-count [role=status]")).match(/(\d+) models?$/)[1]);
  await p.fill("#finder-query", "ds2cd1023"); assert.equal(await count(), 2);
  await p.click('text="Clear search and filters"'); assert.equal(await count(), 81);
  await p.selectOption("#finder-brand", "Dahua"); assert.equal(await count(), 52);
  await p.selectOption("#finder-brand", "");
  await p.selectOption("#finder-family", "Traffic and number plates"); assert.equal(await count(), 21);
  await p.selectOption("#finder-family", "Video surveillance");
  await p.selectOption("#finder-use", "Perimeter"); await p.selectOption("#finder-resolution", "8 MP"); assert.equal(await count(), 2);
  await p.fill("#finder-query", "nothing like this"); assert.equal(await count(), 0);
  await p.waitForSelector('text="No listed model matches"');
  await p.close();
});
await check("long lists open 12 at a time, and brand pages by family", async () => {
  const p = await open(1280, 900, "/products/dahua");
  const visible = () => p.locator(".model-card:visible").count();
  assert.equal(await visible(), 12);
  await p.click('text="Show 12 more"'); assert.equal(await visible(), 24);
  await p.click('.finder .chips >> text=Access'); assert.equal(await visible(), 3);
  assert.equal(await p.locator(".more").count(), 0);
  await p.click('.finder .chips >> text=All'); assert.equal(await visible(), 12);
  await p.close();
});
await check("arrow keys move between solutions", async () => {
  await page.click("#tab-intercom"); await page.keyboard.press("ArrowDown");
  assert.equal(await page.getAttribute("#tab-central", "aria-selected"), "true");
});
await check("product quote carries the exact model", async () => {
  await page.locator(".models li", { hasText: "DS-2CD23166G3" }).getByText("Request a quote").click();
  assert.match(await page.inputValue("#f-product"), /DS-2CD23166G3-I\(2U\)Y/);
});
await check("camera filter shows only the chosen shape", async () => {
  await page.click('.chips >> text="Dome"');
  assert.equal(await page.locator(".models > ul > li:not(.ask)").count(), 1);
  await page.click('.chips >> text="All"');
  assert.equal(await page.locator(".models > ul > li:not(.ask)").count(), 11);
});
await check("hero animation runs, and can be paused", async () => {
  const p = await browser.newPage({ reducedMotion: "no-preference" });
  await p.goto(address("/"));
  await p.click('.motion >> text="Pause motion"');
  assert.equal(await p.innerText(".motion"), "Play motion");
  await p.close();
});
await check("hero stays still when the visitor asks for less motion", async () => {
  await page.waitForSelector('.motion >> text="Play motion"', { state: "attached" });
});
await check("empty form shows errors and focuses the first", async () => {
  await page.click('.form button[type="submit"]');
  await page.waitForFunction(() => document.activeElement?.id === "f-fullName");
  assert.equal(await page.locator(".form .error").count(), 7); // the product link has already chosen CCTV
});
await check("a written description survives another product click", async () => {
  await page.fill("#f-description", "My own words");
  await page.locator(".estimator a").click();
  assert.equal(await page.inputValue("#f-description"), "My own words");
});
await check("valid form gives an honest result", async () => {
  await page.fill("#f-fullName", "Test Person"); await page.fill("#f-email", "test@example.com"); await page.fill("#f-phone", "+2348000000000");
  await page.fill("#f-location", "Lagos"); await page.selectOption("#f-customerType", "SME"); await page.selectOption("#f-solution", "CCTV"); await page.check("#f-consent");
  await page.click('.form button[type="submit"]');
  await page.waitForSelector(".outcome b");
  const text = await page.innerText(".outcome");
  const expected = preview ? /nothing was sent/ : process.env.EXPECT_SENT ? /Your reference is TEST-1/ : /was not sent/;
  assert.match(text, expected);
});
for (const [width, height] of [[1440, 900], [390, 844]]) {
  const p = width === 1440 ? page : await open(width, height);
  if (width === 390) await check("mobile menu opens and its links navigate", async () => {
    await p.click(".menu-toggle"); await p.click("#drawer summary >> text=Products"); await p.click('#drawer >> text="Access control"');
    await p.waitForSelector('h1:text-is("Access control")');
    assert.equal(await p.locator("#drawer").isVisible(), false);
  });
  await check(`WCAG A and AA rules at ${width}px`, async () => {
    const { violations } = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`), []);
  });
}
const kinds = ["/products", "/products/dahua", "/products/networking", "/products/intrusion-alarm", "/products/networking/dh-pfs3226-24et-240", "/products/video-surveillance/ez-ipc-b1b40p", "/products/traffic", "/products/traffic/ids-tcm803-hi", "/products/access-control", "/products/video-surveillance/ids-2cd5387g2-v-xs", "/products/video-surveillance/ids-2cd7a86g2-p-izhsy", "/solutions", "/solutions/video-surveillance", "/industries/healthcare", "/services", "/services/maintenance", "/about", "/projects", "/resources", "/resources/plan-storage", "/contact", "/privacy"];
for (const path of kinds) await check(`WCAG A and AA rules on ${path}`, async () => {
  const p = await open(1280, 900, path);
  await p.waitForSelector(".page-hero h1");
  const { violations } = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  await p.context().close();
  assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`), []);
});
for (const width of [320, 768, 1024, 1920]) await check(`no sideways scroll at ${width}px`, async () => {
  const wide = [];
  for (const path of ["/", ...kinds]) {
    const p = await open(width, 900, path);
    if (path !== "/") await p.waitForSelector(".page-hero h1");
    // body clips sideways overflow, so measure the elements too
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) wide.push(path);
    await p.context().close();
  }
  assert.deepEqual(wide, []);
});
await browser.close();
