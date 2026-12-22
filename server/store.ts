import { enquiryTypes, isEnquiryType, validate, type EnquiryType } from "../lib/enquiry.ts";

/** Runs one statement and returns its rows. Cloudflare's SQLite provides it live, and node:sqlite in the tests. */
type Value = string | number | null | ArrayBuffer;
export type Sql = <T = Record<string, unknown>>(query: string, ...values: Value[]) => T[];

export const roles = {
  owner: "Owner: everything, including people and settings",
  manager: "Enquiry manager: every enquiry, routing, export and the activity log",
  sales: "Sales: quote, survey and partner enquiries assigned to them",
  support: "Support: maintenance requests assigned to them",
  editor: "Content editor: writes page text, questions and guides, and sends them for approval",
  product: "Product manager: writes products and sends them for approval",
  approver: "Approver: edits everything on the website and publishes it",
} as const;
export type Role = keyof typeof roles;

export const statuses = {
  submitted: "Submitted", routed: "Routed", acknowledged: "Acknowledged", qualified: "Qualified", survey: "Site survey",
  proposal: "Proposal or quotation", won: "Won", lost: "Lost", nurture: "Nurture", after_sales: "After-sales",
} as const;
export const urgencies = { low: "Low", normal: "Normal", high: "High" } as const;
const closing = ["won", "lost", "nurture"];

export type Person = { id: number; email: string; name: string; role: Role; active: number };
export type Enquiry = {
  id: number; reference: string; type: EnquiryType; full_name: string; organisation: string; email: string; phone: string; contact_method: string;
  location: string; solution: string; product: string; description: string; details: string; source: string; marketing_consent: number; submitted_at: string;
  status: keyof typeof statuses; assigned_to: number | null; owner_name: string | null; urgency: string; fit: string; next_action: string; follow_up_on: string;
  survey_at: string; quote_reference: string; outcome_reason: string; version: number;
  notify_to: string; team_notified_at: string | null; customer_notified_at: string | null; email_attempts: number;
};
export type Note = { id: number; text: string; author: string; created_at: string };
export type Rule = { id: number; position: number; type: string; solution: string; location_contains: string; assign_to: number | null; notify_email: string; active: number };
export type AuditEntry = { id: number; at: string; actor: string; action: string; subject: string; changes: string };
export type Settings = { emailOn: boolean; emailFrom: string; notifyEmails: string; acknowledgement: string; deployHook: string };
export type Filters = { q?: string; status?: string; type?: string; follow?: string; page?: number };
type Errors = Record<string, string>;
type Form = Record<string, string>;

/** Each step runs once, in order. Add new steps at the end and never change an old one. */
const migrations = [
  `CREATE TABLE people (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
   CREATE TABLE enquiries (
     id INTEGER PRIMARY KEY, reference TEXT NOT NULL UNIQUE, type TEXT NOT NULL,
     full_name TEXT NOT NULL, organisation TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, contact_method TEXT NOT NULL,
     location TEXT NOT NULL, solution TEXT NOT NULL, product TEXT NOT NULL, description TEXT NOT NULL, details TEXT NOT NULL,
     source TEXT NOT NULL, marketing_consent INTEGER NOT NULL, submitted_at TEXT NOT NULL,
     status TEXT NOT NULL DEFAULT 'submitted', assigned_to INTEGER REFERENCES people(id), urgency TEXT NOT NULL DEFAULT '', fit TEXT NOT NULL DEFAULT '',
     next_action TEXT NOT NULL DEFAULT '', follow_up_on TEXT NOT NULL DEFAULT '', survey_at TEXT NOT NULL DEFAULT '',
     quote_reference TEXT NOT NULL DEFAULT '', outcome_reason TEXT NOT NULL DEFAULT '', version INTEGER NOT NULL DEFAULT 1,
     idempotency_key TEXT UNIQUE, visitor_hash TEXT NOT NULL DEFAULT '', notify_to TEXT NOT NULL DEFAULT '[]',
     team_notified_at TEXT, customer_notified_at TEXT, email_attempts INTEGER NOT NULL DEFAULT 0);
   CREATE INDEX enquiries_submitted ON enquiries(submitted_at);
   CREATE INDEX enquiries_owner ON enquiries(assigned_to);
   CREATE TABLE notes (id INTEGER PRIMARY KEY, enquiry_id INTEGER NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE, text TEXT NOT NULL, author TEXT NOT NULL, created_at TEXT NOT NULL);
   CREATE INDEX notes_enquiry ON notes(enquiry_id);
   CREATE TABLE rules (id INTEGER PRIMARY KEY, position INTEGER NOT NULL, type TEXT NOT NULL, solution TEXT NOT NULL, location_contains TEXT NOT NULL, assign_to INTEGER REFERENCES people(id), notify_email TEXT NOT NULL, active INTEGER NOT NULL);
   CREATE TABLE audit (id INTEGER PRIMARY KEY, at TEXT NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, subject TEXT NOT NULL, changes TEXT NOT NULL);
   CREATE TABLE settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE documents (kind TEXT NOT NULL, key TEXT NOT NULL, draft TEXT, state TEXT NOT NULL DEFAULT '', published TEXT, version INTEGER NOT NULL DEFAULT 1, edited_by TEXT NOT NULL, edited_at TEXT NOT NULL, published_by TEXT, published_at TEXT, PRIMARY KEY (kind, key));
   CREATE TABLE history (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, key TEXT NOT NULL, doc TEXT NOT NULL, at TEXT NOT NULL, by TEXT NOT NULL);
   CREATE INDEX history_document ON history(kind, key);
   CREATE TABLE images (name TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL, added_by TEXT NOT NULL, added_at TEXT NOT NULL)`,
];

// No 0, O, 1, I or L, so a reference can be read out over the phone.
const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const code = () => {
  let text = "";
  // 248 is the largest multiple of 31 in a byte, so every letter is equally likely.
  while (text.length < 6) for (const byte of crypto.getRandomValues(new Uint8Array(12))) if (byte < 248 && text.length < 6) text += alphabet[byte % 31];
  return text;
};

const isEmail = (value: string) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(value) && value.length <= 254;
const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const isTime = (value: string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const emails = (value: string) => value.split(/[\s,;]+/).filter(Boolean);
const clean = (value: unknown, limit = 200) => (typeof value === "string" ? value.replaceAll("\0", "").trim().slice(0, limit) : "");

/** Today's date in Nigeria, which is one hour ahead of UTC all year. */
export const today = (now = Date.now()) => new Date(now + 3_600_000).toISOString().slice(0, 10);

export const columns = ["fullName", "organisation", "email", "phone", "contactMethod", "location", "solution", "product", "description"];
const perHour = { visitor: 5, total: 200 };
export const pageSize = 50;
export const maxEmailAttempts = 10;

/** Every rule about enquiries, people and routing. It never sends or renders anything. */
export class Store {
  sql: Sql;
  now: () => number;

  constructor(sql: Sql, now: () => number = Date.now) {
    this.sql = sql;
    this.now = now;
    sql("CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY)");
    const done = sql<{ n: number }>("SELECT count(*) AS n FROM migrations")[0].n;
    for (const [index, step] of migrations.entries()) {
      if (index < done) continue;
      for (const statement of step.split(";")) sql(statement);
      sql("INSERT INTO migrations (id) VALUES (?)", index + 1);
    }
  }

  at = () => new Date(this.now()).toISOString();
  private one<T>(query: string, ...values: (string | number | null)[]) {
    return this.sql<T>(query, ...values)[0] as T | undefined;
  }

  /** Customer details and free text are never copied here, only the names of the fields that changed. */
  record(actor: string, action: string, subject: string, changes: Record<string, string> = {}) {
    this.sql("INSERT INTO audit (at, actor, action, subject, changes) VALUES (?, ?, ?, ?, ?)", this.at(), actor, action, subject.slice(0, 200), JSON.stringify(changes));
  }

  // Settings

  setting(name: string) {
    return this.one<{ value: string }>("SELECT value FROM settings WHERE name = ?", name)?.value ?? "";
  }
  set(name: string, value: string) {
    this.sql("INSERT INTO settings (name, value) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET value = excluded.value", name, value);
  }
  settings(): Settings {
    return { emailOn: this.setting("emailOn") === "yes", emailFrom: this.setting("emailFrom"), notifyEmails: this.setting("notifyEmails"), acknowledgement: this.setting("acknowledgement"), deployHook: this.setting("deployHook") };
  }
  saveSettings(actor: Person, form: Form): Errors {
    const next = {
      emailOn: form.emailOn === "yes" ? "yes" : "", emailFrom: clean(form.emailFrom), notifyEmails: emails(clean(form.notifyEmails, 1000)).join(", "), acknowledgement: clean(form.acknowledgement, 2000),
      // The page never shows the saved link, so an empty box keeps it.
      deployHook: clean(form.deployHook, 500) || this.setting("deployHook"),
    };
    const errors: Errors = {};
    if (next.emailFrom && !isEmail(next.emailFrom)) errors.emailFrom = "Enter one email address";
    if (next.emailOn && !next.emailFrom) errors.emailFrom = "Enter the address that emails are sent from";
    if (next.deployHook && !/^https:\/\/api\.cloudflare\.com\/[\w/.-]+$/.test(next.deployHook)) errors.deployHook = "This is not a Cloudflare deploy hook";
    if (!emails(next.notifyEmails).every(isEmail)) errors.notifyEmails = "Check these email addresses";
    if (Object.keys(errors).length) return errors;
    const changed = Object.entries(next).filter(([name, value]) => this.setting(name) !== value);
    for (const [name, value] of changed) this.set(name, value);
    if (changed.length) this.record(actor.email, "changed settings", "Settings", Object.fromEntries(changed.map(([name]) => [name, "changed"])));
    return {};
  }

  // People

  people() {
    return this.sql<Person>("SELECT * FROM people ORDER BY active DESC, name");
  }
  person(email: string) {
    return this.one<Person>("SELECT * FROM people WHERE email = ? AND active = 1", email.toLowerCase());
  }
  /** Gives the addresses named in the site's configuration the owner role the first time they sign in. */
  signIn(email: string, owners: string[]) {
    const address = email.toLowerCase();
    if (!this.one("SELECT id FROM people WHERE email = ?", address) && owners.includes(address)) {
      this.sql("INSERT INTO people (email, name, role) VALUES (?, ?, 'owner')", address, address.split("@")[0]);
      this.record("system", "added person", address, { role: "owner" });
    }
    return this.person(address);
  }
  savePerson(actor: Person, id: number | null, form: Form): Errors {
    const before = id === null ? undefined : this.one<Person>("SELECT * FROM people WHERE id = ?", id);
    if (id !== null && !before) return { form: "This person no longer exists" };
    const email = before?.email ?? clean(form.email).toLowerCase();
    const name = clean(form.name, 100);
    const role = form.role as Role;
    const active = !before || form.active === "yes" ? 1 : 0;
    const errors: Errors = {};
    if (!isEmail(email)) errors.email = "Enter one email address";
    else if (!before && this.one("SELECT id FROM people WHERE email = ?", email)) errors.email = "This person is already on the list";
    if (!name) errors.name = "Enter a name";
    if (!Object.hasOwn(roles, role)) errors.role = "Choose a role";
    const otherOwners = this.one<{ n: number }>("SELECT count(*) AS n FROM people WHERE role = 'owner' AND active = 1 AND id IS NOT ?", id)!.n;
    if (before?.role === "owner" && before.active && (role !== "owner" || !active) && otherOwners === 0) errors.role = "Someone else must be an owner first";
    if (Object.keys(errors).length) return errors;
    if (before) this.sql("UPDATE people SET name = ?, role = ?, active = ? WHERE id = ?", name, role, active, before.id);
    else this.sql("INSERT INTO people (email, name, role, active) VALUES (?, ?, ?, ?)", email, name, role, active);
    this.record(actor.email, before ? "changed person" : "added person", email, { role, active: active ? "yes" : "no" });
    return {};
  }

  // Routing

  rules() {
    return this.sql<Rule & { owner_name: string | null }>("SELECT rules.*, people.name AS owner_name FROM rules LEFT JOIN people ON people.id = assign_to ORDER BY position, rules.id");
  }
  saveRule(actor: Person, id: number | null, form: Form): Errors {
    const position = Number(form.position);
    const type = clean(form.type);
    const assignTo = form.assign_to ? Number(form.assign_to) : null;
    const notify = clean(form.notify_email);
    const errors: Errors = {};
    if (!Number.isInteger(position) || position < 1 || position > 999) errors.position = "Enter a number from 1 to 999";
    if (type && !isEnquiryType(type)) errors.type = "Choose one of the listed types";
    if (assignTo !== null && !this.one("SELECT id FROM people WHERE id = ? AND active = 1", assignTo)) errors.assign_to = "Choose someone from the list";
    if (notify && !isEmail(notify)) errors.notify_email = "Enter one email address";
    if (assignTo === null && !notify) errors.assign_to = "Choose a person, or enter an address to notify";
    if (Object.keys(errors).length) return errors;
    const values = [position, type, clean(form.solution), clean(form.location_contains, 100), assignTo, notify, form.active === "yes" ? 1 : 0];
    if (id === null) this.sql("INSERT INTO rules (position, type, solution, location_contains, assign_to, notify_email, active) VALUES (?, ?, ?, ?, ?, ?, ?)", ...values);
    else this.sql("UPDATE rules SET position = ?, type = ?, solution = ?, location_contains = ?, assign_to = ?, notify_email = ?, active = ? WHERE id = ?", ...values, id);
    this.record(actor.email, id === null ? "added routing rule" : "changed routing rule", `Rule ${position}`);
    return {};
  }
  deleteRule(actor: Person, id: number) {
    this.sql("DELETE FROM rules WHERE id = ?", id);
    this.record(actor.email, "deleted routing rule", `Rule number ${id}`);
  }

  // Enquiries

  /** Saves an enquiry from the website. The same key always gives the same reference, so a repeated send is saved once. */
  create(body: Record<string, unknown>, visitorHash: string): { reference: string } | { errors: Errors } | { error: "too_many" } {
    const key = clean(body.key, 64) || null;
    const existing = key && this.one<{ reference: string }>("SELECT reference FROM enquiries WHERE idempotency_key = ?", key);
    if (existing) return existing;
    if (!isEnquiryType(body.type)) return { errors: { type: "Choose one of the listed types" } };
    const { data, errors, ok } = validate(body.type, body);
    if (!ok) return { errors };

    const hourAgo = new Date(this.now() - 3_600_000).toISOString();
    const count = (extra: string, ...values: string[]) => this.one<{ n: number }>(`SELECT count(*) AS n FROM enquiries WHERE submitted_at >= ?${extra}`, hourAgo, ...values)!.n;
    if (count("") >= perHour.total || (visitorHash && count(" AND visitor_hash = ?", visitorHash) >= perHour.visitor)) return { error: "too_many" };

    const type = body.type;
    const same = (rule: string, value = "") => !rule || rule.toLowerCase() === value.toLowerCase();
    const rule = this.rules().find((r) => r.active && same(r.type, type) && same(r.solution, data.solution) && data.location.toLowerCase().includes(r.location_contains.toLowerCase()));
    const owner = rule?.assign_to ? this.one<Person>("SELECT * FROM people WHERE id = ? AND active = 1", rule.assign_to) : undefined;
    const told = [...new Set([rule?.notify_email, owner?.email].filter((address): address is string => Boolean(address)))];
    const details = Object.fromEntries(enquiryTypes[type].fields.filter((f) => !columns.includes(f.name) && data[f.name]).map((f) => [f.label, data[f.name]]));
    const reference = `HS-${today(this.now()).slice(2, 4)}-${code()}`;

    this.sql(
      `INSERT INTO enquiries (reference, type, full_name, organisation, email, phone, contact_method, location, solution, product, description, details, source, marketing_consent, submitted_at, status, assigned_to, idempotency_key, visitor_hash, notify_to)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      reference, type, ...columns.map((name) => data[name] ?? ""), JSON.stringify(details), clean(body.source), body.marketing === true ? 1 : 0, this.at(),
      owner ? "routed" : "submitted", owner?.id ?? null, key, visitorHash, JSON.stringify(told.length ? told : emails(this.setting("notifyEmails"))),
    );
    this.record("website", "enquiry received", reference, { type, assigned_to: owner?.email ?? "" });
    return { reference };
  }

  /** Managers see every enquiry. Everyone else sees only what is assigned to them and belongs to their role. */
  private visible(person: Person): [string, (string | number)[]] {
    if (person.role === "owner" || person.role === "manager") return ["1 = 1", []];
    if (person.role !== "sales" && person.role !== "support") return ["1 = 0", []];
    return [person.role === "support" ? "assigned_to = ? AND type = 'maintenance'" : "assigned_to = ? AND type <> 'maintenance'", [person.id]];
  }

  list(person: Person, filters: Filters, limit: number | null = pageSize) {
    const [where, values] = this.visible(person);
    const parts = [where];
    if (filters.status && Object.hasOwn(statuses, filters.status)) { parts.push("status = ?"); values.push(filters.status); }
    if (isEnquiryType(filters.type)) { parts.push("type = ?"); values.push(filters.type); }
    if (filters.follow === "due") { parts.push("follow_up_on <> '' AND follow_up_on <= ? AND status NOT IN ('won', 'lost')"); values.push(today(this.now())); }
    if (filters.follow === "unassigned") parts.push("assigned_to IS NULL");
    if (filters.q) {
      const wanted = filters.q.slice(0, 100);
      const fields = ["reference", "full_name", "organisation", "enquiries.email", "phone", "location", "product"];
      parts.push(`(${fields.map((f) => `instr(lower(${f}), lower(?)) > 0`).join(" OR ")})`);
      values.push(...fields.map(() => wanted));
    }
    const from = `FROM enquiries LEFT JOIN people ON people.id = assigned_to WHERE ${parts.map((p) => `(${p})`).join(" AND ")}`;
    const total = this.one<{ n: number }>(`SELECT count(*) AS n ${from}`, ...values)!.n;
    const page = Math.min(Math.max(1, Math.floor(filters.page || 1)), Math.max(1, Math.ceil(total / pageSize)));
    const rows = this.sql<Enquiry>(`SELECT enquiries.*, people.name AS owner_name ${from} ORDER BY submitted_at DESC, enquiries.id DESC${limit === null ? "" : ` LIMIT ${limit} OFFSET ${(page - 1) * limit}`}`, ...values);
    return { rows, total, page };
  }

  enquiry(person: Person, reference: string) {
    const [where, values] = this.visible(person);
    return this.one<Enquiry>(`SELECT enquiries.*, people.name AS owner_name FROM enquiries LEFT JOIN people ON people.id = assigned_to WHERE reference = ? AND ${where}`, reference, ...values);
  }
  notes(enquiry: Enquiry) {
    return this.sql<Note>("SELECT * FROM notes WHERE enquiry_id = ? ORDER BY id", enquiry.id);
  }

  /** Changes what the team records. What the customer sent cannot be changed. */
  update(actor: Person, enquiry: Enquiry, form: Form): Errors {
    if (Number(form.version) !== enquiry.version) return { form: "Someone else changed this enquiry while you had it open. Check their changes, then make yours again." };
    const next: Record<string, string | number | null> = {
      status: clean(form.status), urgency: clean(form.urgency), fit: clean(form.fit), next_action: clean(form.next_action), follow_up_on: clean(form.follow_up_on),
      survey_at: clean(form.survey_at), quote_reference: clean(form.quote_reference, 60), outcome_reason: clean(form.outcome_reason, 300), assigned_to: enquiry.assigned_to,
    };
    const errors: Errors = {};
    if (actor.role === "owner" || actor.role === "manager") {
      next.assigned_to = form.assigned_to ? Number(form.assigned_to) : null;
      if (next.assigned_to !== null && next.assigned_to !== enquiry.assigned_to && !this.one("SELECT id FROM people WHERE id = ? AND active = 1", next.assigned_to)) errors.assigned_to = "Choose someone from the list";
      if (next.assigned_to !== null && next.status === "submitted") next.status = "routed";
    }
    if (!Object.hasOwn(statuses, next.status as string)) errors.status = "Choose a status";
    if (next.urgency && !Object.hasOwn(urgencies, next.urgency)) errors.urgency = "Choose an urgency";
    if (next.follow_up_on && !isDate(next.follow_up_on as string)) errors.follow_up_on = "Enter a date";
    if (next.survey_at && !isTime(next.survey_at as string)) errors.survey_at = "Enter a date and time";
    if (next.status === "survey" && !next.survey_at) errors.survey_at = "Enter the date agreed with the customer";
    if (closing.includes(next.status as string) && !next.outcome_reason) errors.outcome_reason = "Give a short reason before you close this enquiry";
    if (Object.keys(errors).length) return errors;

    const changed = Object.entries(next).filter(([name, value]) => enquiry[name as keyof Enquiry] !== value);
    if (!changed.length) return {};
    this.sql(`UPDATE enquiries SET ${changed.map(([name]) => `${name} = ?`).join(", ")}, version = version + 1 WHERE id = ?`, ...changed.map(([, value]) => value), enquiry.id);
    const logged = ["status", "urgency", "follow_up_on", "survey_at"];
    const shown = ([name, value]: [string, string | number | null]) => {
      if (name === "assigned_to") return [name, this.people().find((p) => p.id === value)?.email ?? "no one"];
      return [name, logged.includes(name) ? String(value) : "changed"];
    };
    this.record(actor.email, "changed enquiry", enquiry.reference, Object.fromEntries(changed.map(shown)));
    return {};
  }

  addNote(actor: Person, enquiry: Enquiry, text: string): Errors {
    const note = clean(text, 4000);
    if (!note) return { text: "Write a note first" };
    this.sql("INSERT INTO notes (enquiry_id, text, author, created_at) VALUES (?, ?, ?, ?)", enquiry.id, note, actor.name, this.at());
    this.record(actor.email, "added internal note", enquiry.reference);
    return {};
  }

  deleteEnquiry(actor: Person, enquiry: Enquiry) {
    this.sql("DELETE FROM notes WHERE enquiry_id = ?", enquiry.id);
    this.sql("DELETE FROM enquiries WHERE id = ?", enquiry.id);
    this.record(actor.email, "deleted enquiry", enquiry.reference);
  }

  exportCsv(actor: Person, filters: Filters) {
    const names = ["reference", "type", "status", "submitted_at", "full_name", "organisation", "email", "phone", "location", "solution", "product", "description", "owner_name", "follow_up_on", "outcome_reason", "marketing_consent"] as const;
    const { rows } = this.list(actor, filters, null);
    // A spreadsheet runs text that starts with one of these signs as a formula. A leading quote stops that.
    const cell = (value: unknown) => `"${String(value ?? "").replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;
    this.record(actor.email, "exported enquiries", `${rows.length} enquiries`);
    return `\uFEFF${[names.join(","), ...rows.map((row) => names.map((name) => cell(row[name])).join(","))].join("\r\n")}\r\n`;
  }

  audit(page = 1) {
    const size = 100;
    const total = this.one<{ n: number }>("SELECT count(*) AS n FROM audit")!.n;
    const at = Math.min(Math.max(1, Math.floor(page || 1)), Math.max(1, Math.ceil(total / size)));
    return { rows: this.sql<AuditEntry>(`SELECT * FROM audit ORDER BY id DESC LIMIT ${size} OFFSET ${(at - 1) * size}`), total, page: at, size };
  }

  // Email

  /** Enquiries from the last day that still need an email. Older ones are left alone, so turning email on later does not write to past customers. */
  waiting() {
    const { emailOn, acknowledgement } = this.settings();
    if (!emailOn) return [];
    const dayAgo = new Date(this.now() - 86_400_000).toISOString();
    return this.sql<Enquiry>(
      `SELECT * FROM enquiries WHERE submitted_at >= ? AND email_attempts < ? AND ((team_notified_at IS NULL AND notify_to <> '[]')${acknowledgement ? " OR customer_notified_at IS NULL" : ""}) ORDER BY id`,
      dayAgo, maxEmailAttempts,
    );
  }
  emailSent(enquiry: Enquiry, to: "team" | "customer") {
    this.sql(`UPDATE enquiries SET ${to}_notified_at = ? WHERE id = ?`, this.at(), enquiry.id);
    if (to === "customer") {
      this.sql("UPDATE enquiries SET status = 'acknowledged', version = version + 1 WHERE id = ? AND status IN ('submitted', 'routed')", enquiry.id);
      this.record("system", "acknowledgement sent", enquiry.reference);
    }
  }
  emailFailed(enquiry: Enquiry) {
    this.sql("UPDATE enquiries SET email_attempts = email_attempts + 1 WHERE id = ?", enquiry.id);
    if (enquiry.email_attempts + 1 >= maxEmailAttempts) this.record("system", "email failed", enquiry.reference);
  }

  /** The visitor's scrambled address is needed only for the hourly limit. Says whether none are left. */
  forgetVisitors() {
    this.sql("UPDATE enquiries SET visitor_hash = '' WHERE visitor_hash <> '' AND submitted_at < ?", new Date(this.now() - 7_200_000).toISOString());
    return this.one<{ n: number }>("SELECT count(*) AS n FROM enquiries WHERE visitor_hash <> ''")!.n === 0;
  }
}
