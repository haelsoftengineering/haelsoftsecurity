// Screenshots of a running copy: node scripts/shots.mjs <url> <folder>
import { chromium } from "playwright-core";
const [url, dir] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
await Promise.all([[1440, 900], [820, 1100], [390, 844]].map(async ([width, height]) => {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("pageerror", (e) => console.log(width, "error:", e.message));
  page.on("console", (m) => m.type() === "error" && console.log(width, "console:", m.text()));
  await page.goto(url);
  await page.evaluate(async () => { for (const i of document.images) i.loading = "eager"; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  console.log(width, "sideways overflow:", await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "height:", await page.evaluate(() => document.body.scrollHeight));
  await page.screenshot({ path: `${dir}/${width}-top.png` });
  await page.addStyleTag({ content: ".header{position:static!important}.contact-bar{display:none!important}" });
  await page.screenshot({ path: `${dir}/${width}-full.png`, fullPage: true });
}));
await browser.close();
