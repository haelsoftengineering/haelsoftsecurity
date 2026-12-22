import { DurableObject } from "cloudflare:workers";

/** Settings and secrets that Django reads. See .env.example for what each one does. */
const names = [
  "DJANGO_SECRET_KEY", "DJANGO_ALLOWED_HOSTS",
  "DB_NAME", "DB_USER", "DB_PASSWORD", "DB_HOST", "DB_PORT", "DB_SSLMODE",
  "ENQUIRY_API_TOKEN", "ENQUIRIES_PER_VISITOR", "ENQUIRIES_TOTAL",
  "EMAIL_HOST", "EMAIL_PORT", "EMAIL_HOST_USER", "EMAIL_HOST_PASSWORD", "EMAIL_FROM",
  "NOTIFY_EMAILS", "ADMIN_URL", "ACKNOWLEDGEMENT_TEXT",
] as const;

type Env = { BACKEND: DurableObjectNamespace<Backend> } & Partial<Record<(typeof names)[number], string>>;

const PORT = 8080;
const IDLE_MS = 15 * 60 * 1000;

/** One container runs Django. The schedule in wrangler.jsonc keeps it awake, because a cold start takes about ten seconds. */
export class Backend extends DurableObject<Env> {
  private starting?: Promise<void>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const container = ctx.container!;
    if (container.running) void ctx.blockConcurrencyWhile(() => container.setInactivityTimeout(IDLE_MS));
  }

  async fetch(request: Request) {
    await this.ready();
    const url = new URL(request.url);
    const secure = url.protocol === "https:";
    url.protocol = "http:";
    const forwarded = new Request(url, request);
    // Django trusts these headers, so whatever the visitor sent in them is replaced.
    forwarded.headers.set("X-Forwarded-Proto", secure ? "https" : "http");
    forwarded.headers.set("X-Forwarded-For", request.headers.get("CF-Connecting-IP") ?? "");
    forwarded.headers.delete("X-Forwarded-Host");
    const response = await this.ctx.container!.getTcpPort(PORT).fetch(forwarded, { redirect: "manual" });
    if (url.pathname === "/api/enquiries" && response.status === 201) this.ctx.waitUntil(this.sendEmails());
    return response;
  }

  /** Starts Django if it is not running, then sends any waiting emails. */
  async sendEmails() {
    await this.ready();
    if (!this.env.EMAIL_HOST) return;
    const process = await this.ctx.container!.exec(["python", "manage.py", "send_enquiry_emails"]);
    const { exitCode } = await process.output();
    if (exitCode) console.error("send_enquiry_emails ended with code", exitCode);
  }

  /** Requests that arrive together share one start. */
  private ready() {
    return (this.starting ??= this.start().finally(() => (this.starting = undefined)));
  }

  private async start() {
    const container = this.ctx.container!;
    if (!container.running) {
      const env = Object.fromEntries(names.flatMap((name) => (this.env[name] ? [[name, this.env[name]]] : [])));
      container.start({ image: container.images.base, instance: "basic", enableInternet: true, env });
    }
    await container.setInactivityTimeout(IDLE_MS);
    const host = this.env.DJANGO_ALLOWED_HOSTS?.split(",")[0].trim() || "localhost";
    for (let attempt = 0; attempt < 150; attempt++) {
      try {
        const response = await container.getTcpPort(PORT).fetch(`http://${host}/health`, { signal: AbortSignal.timeout(2000) });
        await response.body?.cancel();
        if (response.ok) return;
      } catch {
        // Still starting.
      }
      await scheduler.wait(200);
    }
    throw new Error("Django did not become ready");
  }
}

export default {
  async fetch(request, env) {
    try {
      return await env.BACKEND.getByName("main").fetch(request);
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
      return new Response("The service is starting or unavailable. Try again in a minute.", { status: 503, headers: { "Retry-After": "60" } });
    }
  },
  async scheduled(_event, env) {
    await env.BACKEND.getByName("main").sendEmails();
  },
} satisfies ExportedHandler<Env>;
