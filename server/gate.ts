import { accessReady, signedInEmail, type AccessEnv } from "./access.ts";
import { css } from "./admin.css.ts";
import type { AdminPage, AdminRequest } from "./admin.ts";

type GateEnv = AccessEnv & { OFFICE: { getByName(name: string): { admin(request: AdminRequest, email: string): Promise<AdminPage> } } };

const headers = {
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; style-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};
const plain = (status: number, text: string) => new Response(text, { status, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });

/** The door to the admin. Nothing behind it runs until Cloudflare Access has confirmed who is asking. */
export async function admin(request: Request, env: GateEnv) {
  if (!accessReady(env)) return plain(503, "The admin is not set up yet.");
  const email = await signedInEmail(request, env);
  if (!email) return plain(403, "Sign in through Cloudflare Access to open this page.");

  const url = new URL(request.url);
  if (!["GET", "HEAD", "POST"].includes(request.method)) return plain(405, "This address does not accept that request.");
  if (url.pathname === "/admin.css") return new Response(css, { headers: { ...headers, "Content-Type": "text/css; charset=utf-8" } });

  let form: [string, string][] = [];
  if (request.method === "POST") {
    // A page on another site cannot send this header with our address, so it cannot make changes in the person's name.
    if (request.headers.get("origin") !== url.origin) return plain(403, "This change did not come from the admin.");
    if (Number(request.headers.get("content-length") ?? Infinity) > 100_000) return plain(413, "That is too much text.");
    if (request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded") return plain(415, "Use the forms in the admin.");
    form = [...new URLSearchParams(await request.text())];
  }

  const page = await env.OFFICE.getByName("main").admin({ method: request.method === "HEAD" ? "GET" : request.method, url: url.href, form }, email);
  if (page.location) return new Response(null, { status: page.status, headers: { ...headers, Location: page.location } });
  const type = page.download ? "text/csv" : "text/html";
  return new Response(page.body, { status: page.status, headers: { ...headers, "Content-Type": `${type}; charset=utf-8`, ...(page.download && { "Content-Disposition": `attachment; filename="${page.download}"` }) } });
}
