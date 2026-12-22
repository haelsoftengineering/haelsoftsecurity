import { DurableObject } from "cloudflare:workers";
// The build writes this file. It holds the public settings from .env.production.
// @ts-ignore
import { production } from "../.open-next/cloudflare/next-env.mjs";
import { currentDocuments } from "../lib/documents.ts";
import { adminPage, type AdminRequest } from "./admin.ts";
import { Content } from "./content.ts";
import { enquiryTypes } from "../lib/enquiry.ts";
import { Store, type Enquiry, type Sql } from "./store.ts";

export type OfficeEnv = {
  OWNER_EMAILS?: string;
  ADMIN_HOST?: string;
  EMAIL?: { send(message: { from: { email: string; name: string }; to: string | string[]; subject: string; text: string }): Promise<unknown> };
};

/** The one database behind the enquiry form and the admin. All its work happens in one place, so two people can never save over each other. */
export class Office extends DurableObject<OfficeEnv> {
  private store: Store;
  private content: Content;

  constructor(ctx: DurableObject["ctx"], env: OfficeEnv) {
    super(ctx, env);
    const sql = ((query, ...values) => this.ctx.storage.sql.exec(query, ...values).toArray()) as Sql;
    this.store = this.ctx.storage.transactionSync(() => new Store(sql));
    this.content = new Content(this.store, currentDocuments(production));
  }

  /** Called by the website's own server only. It is not reachable from the internet. */
  async create(body: Record<string, unknown>, visitor: string) {
    let hash = "";
    if (visitor) {
      const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(this.secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
      hash = Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(visitor))), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    const result = this.ctx.storage.transactionSync(() => this.store.create(body, hash));
    if ("reference" in result) await this.wake(1_000);
    return result;
  }

  /** Answers an admin request from someone whom Cloudflare Access has already identified. */
  async admin(request: AdminRequest, email: string) {
    const owners = (this.env.OWNER_EMAILS ?? "").toLowerCase().split(/[\s,]+/).filter(Boolean);
    const page = this.ctx.storage.transactionSync(() => adminPage(this.store, this.content, request, email, owners));
    if (request.method === "POST" && this.store.waiting().length) await this.wake(1_000);
    // A short wait, so several changes published together need only one build.
    if (request.method === "POST" && this.buildDue()) await this.wake(30_000);
    return page;
  }

  /** What the website's build needs. It holds published text only. */
  published() {
    return this.content.snapshot();
  }
  publishedImage(name: string) {
    return this.content.publicImage(name) ?? null;
  }

  private buildDue() {
    return this.store.setting("buildNeeded") === "yes" && Boolean(this.store.setting("deployHook"));
  }
  /** Asks Cloudflare to build the website again. */
  private async build() {
    try {
      const answer = await fetch(this.store.setting("deployHook"), { method: "POST", redirect: "error" });
      if (!answer.ok) throw new Error(`Cloudflare answered ${answer.status}`);
      this.store.set("buildNeeded", "");
      this.store.record("system", "website build started", "Website");
      return true;
    } catch (error) {
      // The message could repeat the link, which is a secret, so only its kind is logged.
      console.error("The build could not be started:", error instanceof Error ? error.name : "unknown error");
      return false;
    }
  }

  /** Sends waiting emails. It runs apart from the visitor's request, so slow email never delays them, and tries again later if one fails. */
  async alarm() {
    if (this.buildDue() && !(await this.build())) await this.wake(300_000);
    const forgotten = this.store.forgetVisitors();
    const { emailFrom, acknowledgement } = this.store.settings();
    const send = (to: string | string[], subject: string, text: string) => {
      if (!this.env.EMAIL) throw new Error("no email binding");
      return this.env.EMAIL.send({ from: { email: emailFrom, name: "Haelsoft Security" }, to, subject, text });
    };
    for (const enquiry of this.store.waiting()) {
      try {
        const people = JSON.parse(enquiry.notify_to) as string[];
        if (people.length && !enquiry.team_notified_at) {
          await send(people, `New enquiry ${enquiry.reference}`, teamEmail(enquiry, this.env.ADMIN_HOST));
          this.store.emailSent(enquiry, "team");
        }
        if (acknowledgement && !enquiry.customer_notified_at) {
          const text = acknowledgement.replace(/\{(name|reference)\}/g, (_, field) => (field === "name" ? enquiry.full_name : enquiry.reference));
          await send(enquiry.email, `We have your enquiry ${enquiry.reference}`, text);
          this.store.emailSent(enquiry, "customer");
        }
      } catch (error) {
        console.error("Email not sent for", enquiry.reference, error instanceof Error ? error.message : "unknown error");
        this.store.emailFailed(enquiry);
      }
    }
    const left = this.store.waiting();
    if (left.length) await this.wake(60_000 * 2 ** Math.min(6, ...left.map((e) => e.email_attempts)));
    else if (!forgotten) await this.wake(7_200_000);
  }

  private async wake(delay: number) {
    const at = Date.now() + delay;
    const planned = await this.ctx.storage.getAlarm();
    if (planned === null || planned > at) await this.ctx.storage.setAlarm(at);
  }

  private secret() {
    if (!this.store.setting("visitorSecret")) this.store.set("visitorSecret", crypto.randomUUID() + crypto.randomUUID());
    return this.store.setting("visitorSecret");
  }
}

/** The team's email holds no customer details, because email is easy to forward by mistake. */
export const teamEmail = (enquiry: Enquiry, host?: string) =>
  `A new enquiry has arrived.\n\nType: ${enquiryTypes[enquiry.type].label}\nReference: ${enquiry.reference}${host ? `\n\nOpen it: https://${host}/enquiries/${enquiry.reference}` : ""}`;
