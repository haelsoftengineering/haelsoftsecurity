import type { currentDocuments } from "../lib/documents.ts";
import { claim, isKind, kinds, problems, slugify, type Doc, type Kind } from "../lib/schema.ts";
import type { Person, Store } from "./store.ts";

type Row = { kind: Kind; key: string; draft: string | null; state: "" | "draft" | "review"; published: string | null; version: number; edited_by: string; edited_at: string; published_by: string | null; published_at: string | null };
export type Upload = { type: string; data: ArrayBuffer };
export type Entry = { key: string; name: string; path?: string; live: Doc | null; draft: Doc | null; state: Row["state"]; version: number; editedBy: string; editedAt: string; hidden: boolean };
export type Version = { id: number; doc: string; at: string; by: string };
type Errors = Record<string, string>;

const maxImage = 1_500_000;
const picture = (bytes: Uint8Array) => {
  const starts = (...expected: number[]) => expected.every((b, i) => bytes[i] === b);
  if (starts(0x89, 0x50, 0x4e, 0x47)) return "image/png";
  if (starts(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (starts(0x52, 0x49, 0x46, 0x46) && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
};

export const canPublish = (person: Person) => person.role === "owner" || person.role === "approver";
export const canEdit = (person: Person, kind: Kind) =>
  canPublish(person) || (person.role === "product" && kind === "product") || (person.role === "editor" && kind !== "product" && kind !== "contact");

/** Drafts, approval and publishing. The website itself changes only when it is built again from the published documents. */
export class Content {
  private store: Store;
  private site: ReturnType<typeof currentDocuments>;

  constructor(store: Store, site: ReturnType<typeof currentDocuments>) {
    this.store = store;
    this.site = site;
  }

  private row(kind: Kind, key: string) {
    return this.store.sql<Row>("SELECT * FROM documents WHERE kind = ? AND key = ?", kind, key)[0] as Row | undefined;
  }

  private entry(kind: Kind, key: string, row?: Row): Entry | null {
    const now = this.site[kind][key];
    if (!now && !row) return null;
    const live = row?.published ? (JSON.parse(row.published) as Doc) : (now?.doc ?? null);
    const draft = row?.draft ? (JSON.parse(row.draft) as Doc) : null;
    const shown = draft ?? live ?? {};
    const name = kind === "page" || kind === "contact" ? now?.name : [shown.model, shown.title ?? shown.q].filter(Boolean).join(" ");
    return { key, name: name || now?.name || key, path: now?.path, live, draft, state: row?.state ?? "", version: row?.version ?? 0, editedBy: row?.edited_by ?? "", editedAt: row?.edited_at ?? "", hidden: Boolean(live?.hidden) };
  }

  list(kind: Kind) {
    const rows = new Map(this.store.sql<Row>("SELECT * FROM documents WHERE kind = ?", kind).map((r) => [r.key, r]));
    return [...new Set([...Object.keys(this.site[kind]), ...rows.keys()])].map((key) => this.entry(kind, key, rows.get(key))!);
  }
  get(kind: Kind, key: string) {
    return this.entry(kind, key, this.row(kind, key));
  }
  waiting(person: Person) {
    const rows = this.store.sql<Row>("SELECT * FROM documents WHERE state <> '' ORDER BY state DESC, edited_at");
    return rows.filter((r) => canEdit(person, r.kind)).map((r) => ({ kind: r.kind, ...this.entry(r.kind, r.key, r)! }));
  }
  history(kind: Kind, key: string) {
    return this.store.sql<Version>("SELECT id, doc, at, by FROM history WHERE kind = ? AND key = ? ORDER BY id DESC LIMIT 20", kind, key);
  }

  /** Saves a draft, even an unfinished one. The website keeps showing the published text. */
  save(person: Person, kind: Kind, key: string | null, form: Record<string, string>, upload: Upload | null): { errors: Errors } | { key: string } {
    const before = key === null ? null : this.get(kind, key);
    if (key !== null && !before) return { errors: { form: "This document no longer exists" } };
    if (before && Number(form.version) !== before.version) return { errors: { form: "Someone else changed this while you had it open. Copy what you typed, open it again and add your changes." } };

    const doc: Doc = {};
    const errors: Errors = {};
    for (const f of kinds[kind].fields) {
      const value = (form[f.name] ?? "").replaceAll("\0", "").replace(/\r\n?/g, "\n").trim();
      const max = f.max ?? (["text", "url", "email", "phone"].includes(f.kind) ? 300 : 6000);
      if (value.length > max) errors[f.name] = `Keep ${f.label.toLowerCase()} under ${max} characters. It has ${value.length}`;
      doc[f.name] = value;
    }
    let at = key;
    if (at === null) {
      const from = kind === "product" ? doc.model : kind === "guide" ? doc.title : doc.q;
      at = kind === "faq" ? `n-${this.store.now().toString(36)}` : slugify(from ?? "").slice(0, 80);
      if (!from || !at) errors[kind === "product" ? "model" : kind === "guide" ? "title" : "q"] = kind === "product" ? "Enter the exact model number first" : `Enter the ${kind === "guide" ? "title" : "question"} first`;
      else if (this.get(kind, at)) errors[kind === "product" ? "model" : "title"] = "This is already on the list";
    }
    if (upload) {
      const type = picture(new Uint8Array(upload.data.slice(0, 16)));
      if (!type) errors.image = "Upload a JPEG, PNG or WebP picture";
      else if (upload.data.byteLength > maxImage) errors.image = "Upload a picture smaller than 1.5 MB";
      else if (!Object.keys(errors).length) {
        // A new name each time, so an upload can never change a picture that is already published.
        doc.image = `${at!.slice(0, 60)}-${this.store.now().toString(36)}`;
        this.store.sql("INSERT INTO images (name, type, data, added_by, added_at) VALUES (?, ?, ?, ?, ?)", doc.image, type, upload.data, person.email, this.store.at());
      }
    }
    if (Object.keys(errors).length) return { errors };
    this.write(person, kind, at!, doc, "draft");
    this.store.record(person.email, before ? "saved draft" : "added draft", `${kinds[kind].one}: ${at}`);
    return { key: at! };
  }

  private write(person: Person, kind: Kind, key: string, draft: Doc | null, state: Row["state"]) {
    this.store.sql(
      `INSERT INTO documents (kind, key, draft, state, edited_by, edited_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (kind, key) DO UPDATE SET draft = excluded.draft, state = excluded.state, edited_by = excluded.edited_by, edited_at = excluded.edited_at, version = version + 1`,
      kind, key, draft && JSON.stringify(draft), state, person.email, this.store.at(),
    );
  }

  /** What the draft would change on the website. */
  changes(kind: Kind, entry: Entry) {
    return kinds[kind].fields.flatMap((f) => {
      const [before, after] = [entry.live?.[f.name] ?? "", entry.draft?.[f.name] ?? ""];
      return before === after ? [] : [{ field: f, before, after }];
    });
  }
  /** Words in the draft's changed text that could claim a status which only Hikvision can grant. */
  claims(kind: Kind, entry: Entry) {
    const all = new RegExp(claim.source, "gi");
    return [...new Set(this.changes(kind, entry).flatMap(({ after }) => after.match(all) ?? []).map((w) => w.toLowerCase()))];
  }

  send(person: Person, kind: Kind, entry: Entry): Errors {
    if (!entry.draft) return { form: "There is no draft to send" };
    const errors = problems(kind, entry.draft);
    if (Object.keys(errors).length) return errors;
    this.write(person, kind, entry.key, entry.draft, "review");
    this.store.record(person.email, "sent for approval", `${kinds[kind].one}: ${entry.key}`);
    return {};
  }

  publish(person: Person, kind: Kind, entry: Entry, form: Record<string, string>): Errors {
    if (!canPublish(person)) return { form: "Only an approver or an owner can publish" };
    if (!entry.draft) return { form: "There is no draft to publish" };
    // The approver must have seen exactly this draft.
    if (Number(form.version) !== entry.version) return { form: "This draft changed after you opened it. Check it again, then publish." };
    const errors = problems(kind, entry.draft);
    if (this.claims(kind, entry).length && form.claims !== "yes") errors.claims = "Confirm the wording about Hikvision status first";
    if (Object.keys(errors).length) return errors;
    const doc = JSON.stringify(entry.draft);
    // The first edit also keeps the text that came with the website, so it can be brought back.
    if (entry.live && !this.history(kind, entry.key).length) this.store.sql("INSERT INTO history (kind, key, doc, at, by) VALUES (?, ?, ?, ?, ?)", kind, entry.key, JSON.stringify(entry.live), this.store.at(), "original text");
    this.store.sql("INSERT INTO history (kind, key, doc, at, by) VALUES (?, ?, ?, ?, ?)", kind, entry.key, doc, this.store.at(), person.email);
    this.store.sql("UPDATE documents SET published = ?, draft = NULL, state = '', version = version + 1, published_by = ?, published_at = ? WHERE kind = ? AND key = ?", doc, person.email, this.store.at(), kind, entry.key);
    this.store.set("buildNeeded", "yes");
    this.store.record(person.email, "published", `${kinds[kind].one}: ${entry.key}`);
    return {};
  }

  discard(person: Person, kind: Kind, entry: Entry) {
    if (entry.live) this.write(person, kind, entry.key, null, "");
    else this.store.sql("DELETE FROM documents WHERE kind = ? AND key = ?", kind, entry.key);
    this.store.record(person.email, "discarded draft", `${kinds[kind].one}: ${entry.key}`);
  }

  /** Copies an earlier version into a draft. It still has to be published. */
  restore(person: Person, kind: Kind, entry: Entry, id: number): Errors {
    const version = this.history(kind, entry.key).find((v) => v.id === id);
    if (!version) return { form: "This version no longer exists" };
    this.write(person, kind, entry.key, JSON.parse(version.doc) as Doc, "draft");
    this.store.record(person.email, "restored a version as a draft", `${kinds[kind].one}: ${entry.key}`);
    return {};
  }

  /** True while the website still shows older text than what has been published. */
  pending() {
    const { content } = this.snapshot();
    return (Object.keys(content) as Kind[]).some((kind) => Object.entries(content[kind]).some(([key, doc]) => {
      const now = this.site[kind][key]?.doc;
      return doc.hidden ? Boolean(now) : kinds[kind].fields.some((f) => (now?.[f.name] ?? null) !== (doc[f.name] ?? ""));
    }));
  }

  pictures() {
    const inUse = Object.values(this.site.product).map((p) => p.doc.image);
    const uploaded = this.store.sql<{ name: string }>("SELECT name FROM images ORDER BY added_at DESC").map((i) => i.name);
    return { uploaded: new Set(uploaded), all: [...new Set([...uploaded, ...inUse])] };
  }
  image(name: string) {
    return this.store.sql<{ type: string; data: ArrayBuffer }>("SELECT type, data FROM images WHERE name = ?", name)[0] as { type: string; data: ArrayBuffer } | undefined;
  }

  /** Published text only, for the website's build. Drafts, names and email addresses never leave the admin. */
  snapshot() {
    const content: Record<string, Record<string, Doc>> = {};
    for (const row of this.store.sql<Row>("SELECT * FROM documents WHERE published IS NOT NULL ORDER BY rowid")) if (isKind(row.kind)) (content[row.kind] ??= {})[row.key] = JSON.parse(row.published!) as Doc;
    return { content, images: this.publicImages(content) };
  }
  private publicImages(content: Record<string, Record<string, Doc>>) {
    const { uploaded } = this.pictures();
    return [...new Set(Object.values(content.product ?? {}).map((d) => d.image))].filter((name) => uploaded.has(name));
  }
  publicImage(name: string) {
    return this.snapshot().images.includes(name) ? this.image(name) : undefined;
  }
}
