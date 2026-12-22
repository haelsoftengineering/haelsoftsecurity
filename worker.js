// Entry point on Cloudflare. `npm run cf:build` creates .open-next/.
import site from "./.open-next/worker.js";
import { admin, published } from "./server/gate.ts";

export { Office } from "./server/office.ts";

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    // Cloudflare says here how the visitor connected.
    const insecure = request.headers.get("cf-visitor")?.includes('"http"');
    if (insecure || url.hostname.startsWith("www.")) {
      url.protocol = "https:";
      url.hostname = url.hostname.replace(/^www\./, "");
      return Response.redirect(url.href, 308);
    }
    if (url.hostname === env.ADMIN_HOST) return admin(request, env);
    if (request.method === "GET" && (url.pathname === "/api/content" || url.pathname.startsWith("/api/content/"))) return published(url, env);
    return site.fetch(request, env, ctx);
  },
};
