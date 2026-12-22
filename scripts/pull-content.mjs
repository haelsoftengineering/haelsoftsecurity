// Brings the text and pictures published in the admin into the build. Runs only on Cloudflare, or when CONTENT_FROM names a site.
import { mkdirSync, writeFileSync } from "node:fs";
import { loadEnvFile } from "node:process";
import sharp from "sharp";
import { isKind, kinds, problems } from "../lib/schema.ts";

try {
  loadEnvFile(".env.production");
} catch {}
const from = process.env.CONTENT_FROM ?? (process.env.WORKERS_CI ? process.env.NEXT_PUBLIC_SITE_URL : "");
if (from === "" || from === "none") {
  console.log("Published edits were not fetched. The build uses the text in the code.");
  process.exit(0);
}

// Stopping here leaves the live website as it is. Building without the edits would quietly undo them.
const stop = (reason) => {
  console.error(`The published edits could not be read from ${from}: ${reason}\nThe live website has not changed. Try the build again. To build without the edits, set CONTENT_FROM=none.`);
  process.exit(1);
};
const get = async (path) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const answer = await fetch(new URL(path, from), { signal: AbortSignal.timeout(20_000), headers: { "User-Agent": "website-build" } });
      if (answer.ok || answer.status === 404) return answer;
      throw new Error(`it answered ${answer.status}`);
    } catch (error) {
      if (attempt === 3) stop(error.message);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
};

const answer = await get("/api/content");
if (answer.status === 404) {
  // Only a website from before the editor existed answers like this.
  console.log("The live website has no editor yet. The build uses the text in the code.");
  process.exit(0);
}
const { content, images } = await answer.json().catch(() => stop("the answer was not readable"));

const parts = [];
for (const kind of Object.keys(kinds)) {
  const docs = {};
  for (const [key, doc] of Object.entries(content?.[kind] ?? {})) {
    const found = Object.values(problems(kind, doc));
    if (found.length) stop(`${kinds[kind].one} ${key} is not valid. ${found.join(". ")}`);
    docs[key] = doc;
  }
  parts.push(`export const ${kind}: Docs = ${JSON.stringify(docs, null, 2)};`);
}
if (Object.keys(content ?? {}).some((kind) => !isKind(kind))) stop("it holds a kind of content that this version does not know");

mkdirSync("public/images", { recursive: true });
for (const name of images) {
  if (!/^[a-z0-9-]+$/.test(name)) stop("a picture has an unexpected name");
  const picture = await get(`/api/content/images/${name}`);
  if (!picture.ok) stop(`the picture ${name} is missing`);
  // Saving it again makes it small and removes hidden data, such as where a photo was taken.
  await sharp(Buffer.from(await picture.arrayBuffer())).rotate().resize(1000, 750, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(`public/images/model-${name}.webp`);
}
writeFileSync("lib/published.ts", `// Written by scripts/pull-content.mjs during the build. Do not edit or commit this version.\ntype Docs = Record<string, Record<string, string>>;\n\n${parts.join("\n")}\n`);
console.log(`Published edits: ${Object.values(content).reduce((n, docs) => n + Object.keys(docs).length, 0)}. Pictures: ${images.length}.`);
