import { getCloudflareContext } from "@opennextjs/cloudflare";
import { isEnquiryType, validate } from "@/lib/enquiry";
import { accessReady, type AccessEnv } from "@/server/access";
import type { Store } from "@/server/store";

type SiteEnv = AccessEnv & { OFFICE?: { getByName(name: string): { create(body: Record<string, unknown>, visitor: string): Promise<ReturnType<Store["create"]>> } } };

const reply = (status: number, body: object) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return reply(403, { error: "forbidden" });

  const text = await request.text();
  if (text.length > 20_000) return reply(413, { error: "too_large" });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(400, { error: "invalid_json" });
  }

  if (!isEnquiryType(body.type)) return reply(400, { error: "invalid_type" });
  // A person never sees this field, so any value means the form was filled in by a script.
  if (typeof body.website === "string" && body.website) return reply(400, { error: "rejected" });

  const { errors, ok } = validate(body.type, body);
  if (!ok) return reply(422, { errors });

  const { env } = getCloudflareContext() as unknown as { env: SiteEnv };
  // The form opens only once someone can sign in to read what it sends.
  if (!env.OFFICE || !accessReady(env)) return reply(503, { error: "not_configured" });

  try {
    // Cloudflare fills this header with the visitor's address. A visitor cannot change it.
    const saved = await env.OFFICE.getByName("main").create(body, request.headers.get("cf-connecting-ip") ?? "");
    if ("error" in saved) return reply(429, { error: "too_many" });
    if ("errors" in saved) return reply(422, { errors: saved.errors });
    return reply(201, { reference: saved.reference });
  } catch (error) {
    console.error("Enquiry could not be saved:", error instanceof Error ? error.message : "unknown error");
    return reply(502, { error: "not_saved" });
  }
}
