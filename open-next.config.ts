import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/** Every page is built in advance and changes only with a new deployment, so ready pages are read from the uploaded files. */
export default {
  ...defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache }),
  // `npm run build` runs OpenNext, so OpenNext must call Next.js directly.
  buildCommand: "node scripts/pull-content.mjs && npx next build",
};
