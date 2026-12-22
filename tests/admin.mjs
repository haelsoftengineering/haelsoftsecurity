// Runs the built site and its admin in a local copy of Cloudflare, with a stand-in for Cloudflare Access.
// Usage: npm run build, then node tests/admin.mjs [folder for screenshots]
import AxeBuilder from "@axe-core/playwright";
import { SignJWT, exportJWK, generateKeyPair } from "jose";
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const shots = process.argv[2];
const port = 8791;
const team = "http://127.0.0.1:8792";
const base = `http://localhost:${port}`;
const site = `http://127.0.0.1:${port}`;

const [ours, theirs] = await Promise.all([generateKeyPair("RS256"), generateKeyPair("RS256")]);
const keys = createServer(async (_, res) => res.end(JSON.stringify({ keys: [{ ...(await exportJWK(ours.publicKey)), kid: "k", alg: "RS256" }] }))).listen(8792, "127.0.0.1");
const token = (email, { key = ours.privateKey, aud = "test-aud", iss = team, exp = "1h" } = {}) =>
  new SignJWT({ email }).setProtectedHeader({ alg: "RS256", kid: "k" }).setAudience([aud]).setIssuer(iss).setIssuedAt().setExpirationTime(exp).sign(key);

const state = mkdtempSync(join(tmpdir(), "office-"));
const vars = { ADMIN_HOST: "localhost", ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: "test-aud", OWNER_EMAILS: "boss@example.com" };
// Wrangler gives every local request the first domain in "routes", so the test leaves them out to keep the two addresses apart.
const config = "wrangler.test.jsonc";
writeFileSync(config, readFileSync("wrangler.jsonc", "utf8").replace(/"routes": \[[\s\S]*?\n  \],/, ""));
let log = "";
const server = spawn(process.execPath, ["node_modules/wrangler/wrangler-dist/cli.js", "dev", "--config", config, "--port", String(port), "--ip", "127.0.0.1", "--persist-to", state, ...Object.entries(vars).flatMap(([k, v]) => ["--var", `${k}:${v}`])], { env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" } });
for (const stream of [server.stdout, server.stderr]) stream.on("data", (text) => (log += text));

let failed = 0;
const check = async (name, run) => {
  try {
    await run();
    console.log(`ok   ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL ${name}\n     ${error.message}`);
  }
};
const quote = { type: "quote", fullName: "Ada <b>Test</b>", organisation: "Test Shop", email: "ada@example.com", phone: "+2348000000000", location: "Ikeja, Lagos", solution: "CCTV", customerType: "SME", quantity: "8", description: "Eight cameras for a shop.\nTwo floors.", consent: true };
const send = (body, headers = {}) => fetch(`${site}/api/enquiries`, { method: "POST", headers: { "Content-Type": "application/json", Origin: site, ...headers }, body: JSON.stringify(body) });

try {
  for (let i = 0; i < 60 && !(await fetch(`${site}/robots.txt`).catch(() => null))?.ok; i++) await new Promise((r) => setTimeout(r, 500));
  let reference = "";

  await check("the form saves an enquiry once", async () => {
    const [a, b] = await Promise.all([send({ ...quote, key: "same" }), send({ ...quote, key: "same" })]);
    assert.deepEqual([a.status, b.status], [201, 201]);
    ({ reference } = await a.json());
    assert.equal((await b.json()).reference, reference);
  });
  await check("the form refuses another site, bad data and a sixth enquiry in an hour", async () => {
    assert.equal((await send(quote, { Origin: "https://evil.example" })).status, 403);
    assert.equal((await send({ ...quote, email: "no" })).status, 422);
    const codes = [];
    for (let i = 0; i < 5; i++) codes.push((await send({ ...quote, fullName: `Customer ${i}` })).status);
    assert.deepEqual(codes, [201, 201, 201, 201, 429]);
  });

  const open = (path, jwt, init = {}) => fetch(`${base}${path}`, { redirect: "manual", ...init, headers: { ...(jwt && { "cf-access-jwt-assertion": jwt }), ...init.headers } });
  const boss = await token("Boss@example.com");
  await check("only a valid Cloudflare Access token opens the admin", async () => {
    assert.equal((await open("/")).status, 403);
    for (const bad of ["x", await token("boss@example.com", { key: theirs.privateKey }), await token("boss@example.com", { aud: "other" }), await token("boss@example.com", { iss: "https://evil.example" }), await token("boss@example.com", { exp: "-1h" })]) assert.equal((await open("/", bad)).status, 403);
    assert.equal((await open("/", await token("stranger@example.com"))).status, 403);
    const page = await open("/", boss);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get("cache-control"), "no-store");
    assert.match(page.headers.get("content-security-policy"), /default-src 'none'/);
    assert.match(page.headers.get("x-robots-tag"), /noindex/);
  });
  await check("the admin cannot be reached through the public address", async () => {
    const page = await fetch(`${site}/enquiries/${reference}`, { headers: { "cf-access-jwt-assertion": boss } });
    assert.equal(page.status, 404);
    assert.doesNotMatch(await page.text(), /ada@example/);
  });
  await check("a change sent from another site is refused", async () => {
    const init = { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: "https://evil.example" }, body: "name=x&email=x@example.com&role=owner" };
    assert.equal((await open("/people", boss, init)).status, 403);
    delete init.headers.Origin;
    assert.equal((await open("/people", boss, init)).status, 403);
  });

  const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, extraHTTPHeaders: { "cf-access-jwt-assertion": boss } });
  const page = await context.newPage();
  const problems = [];
  page.on("console", (m) => m.type() === "error" && !m.text().includes("422") && problems.push(m.text()));
  const shot = (name) => shots && page.screenshot({ path: join(shots, `${name}.png`), fullPage: true });
  const press = async (name) => { await page.getByRole("button", { name, exact: true }).click(); await page.waitForLoadState(); };

  await check("an owner adds a person and a rule, and the next enquiry is assigned", async () => {
    await page.goto(`${base}/people`);
    await page.getByLabel("Name", { exact: true }).fill("Sola Sales");
    await page.getByLabel("Email they sign in with").fill("sola@example.com");
    await page.getByLabel("Role", { exact: true }).selectOption("sales");
    await press("Save person");
    assert.ok(await page.getByRole("cell", { name: "sola@example.com" }).count());
    await page.goto(`${base}/routing`);
    await page.getByLabel("Location contains").fill("Kano");
    await page.getByLabel("Assign to").selectOption({ label: "Sola Sales" });
    await press("Save rule");
    assert.equal((await send({ ...quote, fullName: "Kano Customer", location: "Kano" }, { "cf-connecting-ip": "203.0.113.9" })).status, 201);
    await page.goto(`${base}/?q=Kano`);
    assert.match(await page.locator("tbody tr").innerText(), /Routed[\s\S]*Sola Sales/);
    await page.goto(base);
    await shot("list");
  });
  await check("an enquiry can be worked on, and mistakes keep what was typed", async () => {
    await page.goto(`${base}/enquiries/${reference}`);
    assert.match(await page.locator("dl").innerText(), /Ada <b>Test<\/b>/);
    await page.getByLabel("Next action").fill("Call on Monday");
    await page.getByLabel("Status").selectOption("lost");
    await press("Save progress");
    assert.ok(await page.getByRole("alert").count());
    assert.equal(await page.getByLabel("Next action").inputValue(), "Call on Monday");
    await shot("error");
    await page.getByLabel("Status").selectOption("survey");
    await page.getByLabel("Site survey, once agreed").fill("2027-01-05T10:00");
    await press("Save progress");
    assert.equal(await page.getByRole("status").innerText(), "Saved.");
    await page.getByLabel("Add a note").fill("Customer prefers mornings");
    await press("Add note");
    assert.ok(await page.getByText("Customer prefers mornings").count());
    await shot("enquiry");
  });
  await check("the export downloads", async () => {
    await page.goto(base);
    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export these as CSV" }).click()]);
    assert.match(file.suggestedFilename(), /^enquiries-.*\.csv$/);
  });
  await check("a product goes from draft to the website's build, with its picture", async () => {
    await page.goto(`${base}/content/product/new`);
    const fill = { "Exact model number": "DS-TEST(1)/X", Name: "Test Camera", "Technology": "ColorVu", "Main use": "Perimeter", "Source document": "test.pdf", "Checked against the source on": "2026-12-01", "Summary (optional)": "A test camera.", "Date on the datasheet (optional)": "1 December 2026", "Features (optional)": "One feature", "Where it fits (optional)": "Shops", "Specifications (optional)": "# Picture\nLens | 2.8 mm" };
    for (const [label, value] of Object.entries(fill)) await page.getByLabel(label, { exact: true }).fill(value);
    await page.getByLabel("Product family").selectOption("video-surveillance");
    await page.getByLabel("Shape or type").selectOption("Bullet");
    await page.getByLabel("Or upload a new one").setInputFiles("public/images/social.jpg");
    await shot("editor");
    await press("Save draft");
    assert.match(await page.getByRole("status").innerText(), /Draft saved/);
    assert.ok(await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)), "a picture is broken");
    await shot("review");
    assert.deepEqual((await (await fetch(`${site}/api/content`)).json()).content, {});
    await press("Publish");
    assert.match(await page.getByRole("status").innerText(), /Published/);
    await shot("website");
    const { content, images } = await (await fetch(`${site}/api/content`)).json();
    assert.equal(content.product["ds-test1-x"].title, "Test Camera");
    assert.equal(images.length, 1);
    const saved = readFileSync("lib/published.ts");
    const picture = `public/images/model-${images[0]}.webp`;
    try {
      // The build runs these two steps on Cloudflare.
      execFileSync(process.execPath, ["scripts/pull-content.mjs"], { env: { ...process.env, CONTENT_FROM: site } });
      const routes = execFileSync(process.execPath, ["-e", "import('./lib/routes.ts').then((m) => console.log(JSON.stringify(m.routes)))"], { stdio: ["ignore", "pipe", "ignore"] });
      assert.ok(JSON.parse(routes).some((r) => r.path === "/products/video-surveillance/ds-test1-x"));
      assert.ok(readFileSync(picture).length > 1000);
    } finally {
      if (!process.env.KEEP_CONTENT) {
        writeFileSync("lib/published.ts", saved);
        rmSync(picture, { force: true });
      }
    }
  });
  await check("every admin page is accessible and fits a phone", async () => {
    for (const path of ["/", `/enquiries/${reference}`, "/routing", "/people", "/settings", "/activity", "/content", "/content/product", "/content/product/new", "/content/page/edit?key=/", "/content/guide/edit?key=plan-storage", "/content/contact/edit?key=contact", "/missing"]) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(base + path);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      assert.deepEqual(violations.map((v) => `${path} ${v.id} ${v.nodes[0].html}`), []);
      await page.setViewportSize({ width: 390, height: 800 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} is too wide`);
      if (path.startsWith("/enquiries")) await shot("phone");
    }
  });
  await check("the browser reports no errors", () => assert.deepEqual(problems.filter((t) => !t.includes("404")), []));
  await browser.close();

  await check("a failed email never loses the enquiry", async () => {
    const init = (body) => ({ method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: base }, body });
    assert.equal((await open("/settings", boss, init("emailOn=yes&emailFrom=site@example.com&notifyEmails=team@example.com"))).status, 303);
    assert.equal((await send({ ...quote, fullName: "Email Test" }, { "cf-connecting-ip": "203.0.113.10" })).status, 201);
    await new Promise((r) => setTimeout(r, 3000));
    assert.match(await (await open("/?q=Email+Test", boss)).text(), /Email Test/);
  });
} finally {
  server.kill();
  keys.close();
  if (process.env.LOG) console.log(log.slice(-4000));
  await new Promise((r) => server.once("exit", r));
  rmSync(state, { recursive: true, force: true });
  rmSync(config);
}
process.exit(failed ? 1 : 0);
