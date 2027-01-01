// Builds ./preview: a self-contained review copy of the whole website, from the same components as the real site.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { build } from "esbuild";

const out = "preview";
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
// The same contact details as the live site, so the review copy never shows them as missing.
const live = parseEnv(readFileSync(".env.production", "utf8"));
const options = {
  bundle: true, jsx: "automatic", alias: { "@": process.cwd() }, logLevel: "warning",
  define: { "process.env.NEXT_PUBLIC_PREVIEW": '"1"', "process.env.NODE_ENV": '"production"', ...Object.fromEntries(["PHONE", "WHATSAPP", "EMAIL", "COVERAGE"].map((k) => [`process.env.NEXT_PUBLIC_${k}`, JSON.stringify(live[`NEXT_PUBLIC_${k}`] ?? "")])), "process.env.NEXT_PUBLIC_SITE_URL": '""', "process.env.NEXT_PUBLIC_ALLOW_INDEXING": '""' },
};
const load = (contents, extra) => build({ ...options, stdin: { contents, resolveDir: process.cwd(), loader: "tsx" }, ...extra });

await load(`import { renderToString } from "react-dom/server"; import { PreviewApp } from "./scripts/preview-app"; export default renderToString(<PreviewApp />);`, { platform: "node", format: "cjs", outfile: "node_modules/.cache/preview-server.cjs" });
await load(`import { hydrateRoot } from "react-dom/client"; import { PreviewApp } from "./scripts/preview-app"; hydrateRoot(document.getElementById("root"), <PreviewApp />);`, { platform: "browser", format: "iife", minify: true, outfile: `${out}/app.js` });
const { default: loaded } = await import(`file://${process.cwd()}/node_modules/.cache/preview-server.cjs`);
const html = loaded.default ?? loaded;

execFileSync("node_modules/.bin/tailwindcss", ["-i", "app/globals.css", "-o", `${out}/site.css`, "--minify"], { stdio: ["ignore", "ignore", "inherit"] });
const font = `@font-face{font-family:Archivo;src:url(archivo.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%;font-display:swap}:root{--font-archivo:Archivo}`;
writeFileSync(`${out}/site.css`, font + readFileSync(`${out}/site.css`, "utf8"));
cpSync("app/fonts/archivo.woff2", `${out}/archivo.woff2`);
cpSync("public/images", `${out}/images`, { recursive: true });
writeFileSync(`${out}/index.html`, `<!DOCTYPE html>
<html lang="en-NG"><head><meta charset="utf-8"><title>Haelsoft Security website</title>
<meta name="claude:search" content="Complete website of Haelsoft Security, a security systems integrator in Nigeria. Visitors explore seven security solutions on a 3D site model, search Hikvision and Dahua products, read solution, industry and service pages, estimate CCTV storage and fill in an enquiry form. Red, black and white company website with a night-time architectural model.">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="site.css"></head>
<body id="top"><div id="root">${html}</div><script src="app.js"></script></body></html>`);
console.log("Review copy written to preview/");
