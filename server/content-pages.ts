import { familyNames, isKind, kinds, type DocField, type Kind } from "../lib/schema.ts";
import type { AdminPage } from "./admin.ts";
import { canEdit, canPublish, type Content, type Entry, type Upload } from "./content.ts";
import { html, type Html } from "./html.ts";
import type { Person, Store } from "./store.ts";
import { area, errorList, field, input, layout, query, select, tick, when, type Errors, type Form } from "./ui.ts";

type Ask = { action: string; second: string; params: URLSearchParams; post: boolean; form: Form; file?: Upload; notice: string };

const states = { "": "", draft: "Draft", review: "Waiting for approval" } as const;
const link = (kind: Kind, action: string, key: string) => `/content/${kind}/${action}${query({ key })}`;
const shown = (f: DocField, value: string) => (f.kind === "yes" ? (value ? "Yes" : "No") : f.name === "family" ? (familyNames[value as keyof typeof familyNames] ?? value) : value);
const tag = (entry: Entry) => html`${entry.state && html`<span class="tag ${entry.state}">${states[entry.state]}</span> `}${entry.hidden ? html`<span class="tag">Hidden</span>` : !entry.live && html`<span class="tag">Not on the website</span>`}`;

function home(store: Store, content: Content, person: Person, notice: string) {
  const waiting = content.waiting(person);
  const pending = content.pending();
  const hook = Boolean(store.setting("deployHook"));
  return layout(person, "Website", html`
${pending && html`<p class="notice">${hook ? "Published changes are on their way. The website usually updates within a few minutes." : "Published changes are waiting for the next build. Ask an owner to add a deploy hook under Settings, so this happens by itself."}</p>`}
<section aria-labelledby="open"><h2 id="open">Open drafts</h2>${waiting.length > 0
    ? html`<ul class="plain-list">${waiting.map((e) => html`<li><a href="${link(e.kind, "review", e.key)}">${e.name}</a> ${tag(e)}<small>${kinds[e.kind].label}, edited by ${e.editedBy}, ${when(e.editedAt)}</small></li>`)}</ul>`
    : html`<p>Nothing is waiting.</p>`}</section>
<div class="tiles">${(Object.keys(kinds) as Kind[]).filter((k) => canEdit(person, k)).map((k) => html`<a class="tile" href="${k === "contact" ? link(k, "edit", "contact") : `/content/${k}`}"><b>${kinds[k].label}</b><small>${kinds[k].intro}</small></a>`)}</div>`, "/content", notice);
}

function list(content: Content, person: Person, kind: Kind, notice: string) {
  const k = kinds[kind];
  return layout(person, k.label, html`<p><a href="/content">Website</a></p><p>${k.intro}</p>${k.canAdd && html`<p><a class="button" href="/content/${kind}/new">Add a ${k.one}</a></p>`}
<div class="scroll" tabindex="0" role="region" aria-label="${k.label}"><table><thead><tr><th>Name</th><th>State</th></tr></thead><tbody>${content.list(kind).map((e) => html`<tr><td class="wrap"><a href="${link(kind, e.draft ? "review" : "edit", e.key)}">${e.name}</a></td><td>${tag(e)}</td></tr>`)}</tbody></table></div>`, "/content", notice);
}

function control(content: Content, f: DocField, value: string, errors: Errors): Html {
  const label = f.required ? f.label : `${f.label} (optional)`;
  if (f.kind === "yes") return tick(f.name, f.label, value === "yes");
  if (f.kind === "choice") return select(f.name, label, value, [["", "Choose"], ...f.options!.map((o): [string, string] => [o, shown(f, o)])], errors, f.hint);
  if (f.kind === "image") {
    const { all } = content.pictures();
    return html`${value && html`<img class="thumb" src="${pictureUrl(content, value)}" alt="Current picture">`}${select(f.name, label, value, [["", "No picture"], ...(value && !all.includes(value) ? [value] : []), ...all].map((o) => (Array.isArray(o) ? o : [o, o]) as [string, string]), errors)}${field("file", "Or upload a new one", {}, (a) => html`<input type="file" accept="image/jpeg,image/png,image/webp" ${a}>`, "JPEG, PNG or WebP, up to 1.5 MB. Use Hikvision pictures only if you have the right to")}`;
  }
  if (["text", "url", "email", "phone", "number", "date"].includes(f.kind)) return input(f.name, label, value, errors, { type: f.kind === "date" ? "date" : "text", hint: f.hint, max: f.max ?? 300 });
  const rows = f.kind === "area" ? 4 : f.kind === "specs" || f.kind === "sections" ? 18 : 6;
  return area(f.name, label, value, errors, f.hint, f.max ?? 6000, rows);
}
const pictureUrl = (content: Content, name: string) => (content.pictures().uploaded.has(name) ? `/content/pictures/${name}` : `/images/model-${name}.webp`);

function editor(content: Content, person: Person, kind: Kind, entry: Entry | null, notice: string, errors: Errors = {}, form?: Form) {
  const k = kinds[kind];
  const v = form ?? entry?.draft ?? entry?.live ?? {};
  const history = entry ? content.history(kind, entry.key) : [];
  return layout(person, entry ? entry.name : `Add a ${k.one}`, html`<p><a href="/content/${kind === "contact" ? "" : kind}">${kind === "contact" ? "Website" : k.label}</a>${entry?.path && html` · <a href="https://haelsoftsecurity.com${entry.path}">See the page</a>`}</p>
${entry && html`<p>${tag(entry)}</p>`}${errorList(errors)}<section class="narrow wide" aria-label="Edit"><p>${k.intro}</p><form method="post" action="${entry ? link(kind, "edit", entry.key) : `/content/${kind}/new`}"${kind === "product" && html` enctype="multipart/form-data"`}><input type="hidden" name="version" value="${entry?.version ?? 0}">
${k.fields.map((f) => control(content, f, v[f.name] ?? "", errors))}<button>Save draft</button></form></section>
${entry && history.length > 0 && html`<section class="narrow wide" aria-labelledby="old"><h2 id="old">Published versions</h2><ul class="plain-list">${history.map((h, i) => html`<li>${when(h.at)}, ${h.by}${i === 0 ? html` <b>(newest)</b>` : html`<form method="post" action="${link(kind, "restore", entry.key)}"><input type="hidden" name="id" value="${h.id}"><button class="link">Copy to a draft<span class="hidden"> the version of ${when(h.at)}</span></button></form>`}</li>`)}</ul></section>`}`, "/content", notice);
}

function review(content: Content, person: Person, kind: Kind, entry: Entry, notice: string, errors: Errors = {}) {
  const changes = content.changes(kind, entry);
  const claims = content.claims(kind, entry);
  const cell = (f: DocField, value: string) => (f.kind === "image" && value ? html`<img class="thumb" src="${pictureUrl(content, value)}" alt="${value}">` : value || f.kind === "yes" ? html`<span class="message">${shown(f, value)}</span>` : html`<i>Empty</i>`);
  return layout(person, entry.name, html`<p><a href="/content">Website</a></p><p>${tag(entry)} Edited by ${entry.editedBy}, ${when(entry.editedAt)}</p>${errorList(errors)}
<section aria-labelledby="changes"><h2 id="changes">What this draft changes</h2>${changes.length > 0
    ? html`<div class="scroll" tabindex="0" role="region" aria-label="Changes"><table class="compare"><thead><tr><th>Field</th><th>On the website now</th><th>New</th></tr></thead><tbody>${changes.map((c) => html`<tr><th scope="row" id="f-${c.field.name}">${c.field.label}</th><td>${cell(c.field, c.before)}</td><td>${cell(c.field, c.after)}</td></tr>`)}</tbody></table></div>`
    : html`<p>The draft is the same as the published text.</p>`}</section>
<div class="row"><a class="button plain" href="${link(kind, "edit", entry.key)}">Edit this draft</a>
${canPublish(person)
    ? html`<form method="post" action="${link(kind, "publish", entry.key)}"><input type="hidden" name="version" value="${entry.version}">${claims.length > 0 && tick("claims", `This text says: ${claims.join(", ")}. I have checked that it claims no Hikvision status that we do not hold in writing.`, false)}<button>Publish</button></form>`
    : entry.state === "draft" && html`<form method="post" action="${link(kind, "send", entry.key)}"><button>Send for approval</button></form>`}
<form method="post" action="${link(kind, "discard", entry.key)}"><button class="link">Discard this draft</button></form></div>`, "/content", notice);
}

/** Answers a request under /content. Returns null when there is no such page, or the person may not see it. */
export function contentPage(store: Store, content: Content, person: Person, { action: kind, second: action, params, post, form, file, notice }: Ask): AdminPage | null {
  const go = (location: string): AdminPage => ({ status: 303, location });
  if (!kind && !post) return { status: 200, body: home(store, content, person, notice) };
  if (kind === "pictures" && !post) {
    const image = content.image(action);
    return image ? { status: 200, image } : null;
  }
  if (!isKind(kind) || !canEdit(person, kind)) return null;
  if (!action && !post) return { status: 200, body: list(content, person, kind, notice) };
  if (action === "new" && kinds[kind].canAdd) {
    if (!post) return { status: 200, body: editor(content, person, kind, null, "") };
    const saved = content.save(person, kind, null, form, file ?? null);
    return "key" in saved ? go(`${link(kind, "review", saved.key)}&done=draft`) : { status: 422, body: editor(content, person, kind, null, "", saved.errors, form) };
  }

  const key = params.get("key") ?? "";
  const entry = content.get(kind, key);
  if (!entry) return null;
  if (action === "edit") {
    if (!post) return { status: 200, body: editor(content, person, kind, entry, notice) };
    const saved = content.save(person, kind, key, form, file ?? null);
    return "key" in saved ? go(`${link(kind, "review", key)}&done=draft`) : { status: 422, body: editor(content, person, kind, entry, "", saved.errors, form) };
  }
  if (action === "review" && !post) return entry.draft ? { status: 200, body: review(content, person, kind, entry, notice) } : go(link(kind, "edit", key));
  if (!post) return null;
  const answer = (errors: Errors, done: string): AdminPage => (Object.keys(errors).length ? { status: 422, body: entry.draft ? review(content, person, kind, entry, "", errors) : editor(content, person, kind, entry, "", errors) } : go(done));
  if (action === "send") return answer(content.send(person, kind, entry), `${link(kind, "review", key)}&done=sent`);
  if (action === "publish") return answer(content.publish(person, kind, entry, form), "/content?done=published");
  if (action === "restore") return answer(content.restore(person, kind, entry, Number(form.id)), `${link(kind, "review", key)}&done=restored`);
  if (action === "discard") {
    content.discard(person, kind, entry);
    return go("/content?done=discarded");
  }
  return null;
}
