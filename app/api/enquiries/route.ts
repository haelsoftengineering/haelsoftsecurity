import { enquiryTypes, isEnquiryType, validate } from "@/lib/enquiry";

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

  const { data, errors, ok } = validate(body.type, body);
  if (!ok) return reply(422, { errors });

  const api = process.env.ENQUIRY_API_URL;
  if (!api) return reply(503, { error: "not_configured" });

  // The proxy in front of the site sets this header. Without one, only the total limit applies.
  const visitor = process.env.CLIENT_IP_HEADER ? request.headers.get(process.env.CLIENT_IP_HEADER)?.split(",")[0].trim() : "";

  try {
    const saved = await fetch(api, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.ENQUIRY_API_TOKEN ?? ""}` },
      body: JSON.stringify({
        type: body.type,
        type_label: enquiryTypes[body.type].label,
        source: typeof body.source === "string" ? body.source.slice(0, 200) : "",
        idempotency_key: typeof body.key === "string" ? body.key.slice(0, 64) : "",
        marketing_consent: body.marketing === true,
        visitor: visitor ?? "",
        ...data,
      }),
      // Long enough for the enquiry service to start after an update.
      signal: AbortSignal.timeout(25_000),
    });
    if (saved.status === 429) return reply(429, { error: "too_many" });
    const result = (await saved.json()) as { reference?: unknown; errors?: { email?: unknown } };
    // The database checks email addresses more strictly than the form does.
    if (saved.status === 422 && result.errors?.email) return reply(422, { errors: { email: "Check this email address" } });
    // Only a saved lead with a reference counts as success.
    if (!saved.ok || typeof result.reference !== "string") throw new Error(`Enquiry API answered ${saved.status}`);
    return reply(201, { reference: result.reference });
  } catch (error) {
    console.error("Enquiry could not be saved:", error instanceof Error ? error.message : "unknown error");
    return reply(502, { error: "not_saved" });
  }
}
