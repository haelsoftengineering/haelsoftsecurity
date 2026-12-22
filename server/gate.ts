import { accessReady, signedInEmail, type AccessEnv } from "./access.ts";
import { css } from "./admin.css.ts";
import type { AdminPage, AdminRequest } from "./admin.ts";
import type { Content, Upload } from "./content.ts";

type Snapshot = ReturnType<Content["snapshot"]>;
type GateEnv = AccessEnv & {
  OFFICE: { getByName(name: string): { admin(request: AdminRequest, email: string): Promise<AdminPage>; published(): Promise<Snapshot>; publishedImage(name: string): Promise<{ type: string; data: ArrayBuffer } | null> } };
};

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
  let file: Upload | undefined;
  if (request.method === "POST") {
    // A page on another site cannot send this header with our address, so it cannot make changes in the person's name.
    if (request.headers.get("origin") !== url.origin) return plain(403, "This change did not come from the admin.");
    const type = request.headers.get("content-type")?.split(";")[0];
    const upload = type === "multipart/form-data" && url.pathname.startsWith("/content/product/");
    if (!upload && type !== "application/x-www-form-urlencoded") return plain(415, "Use the forms in the admin.");
    if (Number(request.headers.get("content-length") ?? Infinity) > (upload ? 2_000_000 : 100_000)) return plain(413, upload ? "That picture is too large. Go back and choose one smaller than 1.5 MB." : "That is too much text.");
    for (const [name, value] of await request.formData()) {
      if (typeof value === "string") form.push([name, value]);
      else if (value.size > 0) file = { type: value.type, data: await value.arrayBuffer() };
    }
  }

  const page = await env.OFFICE.getByName("main").admin({ method: request.method === "HEAD" ? "GET" : request.method, url: url.href, form, file }, email);
  if (page.location) return new Response(null, { status: page.status, headers: { ...headers, Location: page.location } });
  if (page.image) return new Response(page.image.data, { headers: { ...headers, "Content-Type": page.image.type } });
  const type = page.download ? "text/csv" : "text/html";
  return new Response(page.body, { status: page.status, headers: { ...headers, "Content-Type": `${type}; charset=utf-8`, ...(page.download && { "Content-Disposition": `attachment; filename="${page.download}"` }) } });
}

/** Published content for the website's build. It is public, because the website shows the same text. */
export async function published(url: URL, env: GateEnv) {
  const office = env.OFFICE.getByName("main");
  const name = url.pathname.match(/^\/api\/content\/images\/([a-z0-9-]+)$/)?.[1];
  if (!name) return Response.json(await office.published(), { headers });
  const image = await office.publishedImage(name);
  return image ? new Response(image.data, { headers: { ...headers, "Content-Type": image.type } }) : plain(404, "Not found");
}
