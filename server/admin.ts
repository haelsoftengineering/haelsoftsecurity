import { enquiryTypes, solutionOptions, type EnquiryType } from "../lib/enquiry.ts";
import { contentPage } from "./content-pages.ts";
import type { Content, Upload } from "./content.ts";
import { html } from "./html.ts";
import { pageSize, roles, statuses, urgencies, type Enquiry, type Filters, type Person, type Role, type Store } from "./store.ts";
import { area, day, errorList, input, layout, leads, pages, query, select, tick, when, writes, type Errors, type Form } from "./ui.ts";

export type AdminRequest = { method: string; url: string; form: [string, string][]; file?: Upload };
export type AdminPage = { status: number; body?: string; location?: string; download?: string; image?: { type: string; data: ArrayBuffer } };

const typeLabels = Object.fromEntries(Object.entries(enquiryTypes).map(([id, t]) => [id, t.label])) as Record<EnquiryType, string>;
const people = (store: Store, chosen: number | null, none: string): [string | number, string][] => [["", none], ...store.people().filter((p) => p.active || p.id === chosen).map((p): [number, string] => [p.id, p.active ? p.name : `${p.name} (no longer active)`])];


function enquiryList(store: Store, person: Person, filters: Filters, notice: string) {
  const { rows, total, page } = store.list(person, filters);
  const active = { q: filters.q, status: filters.status, type: filters.type, follow: filters.follow };
  const follow: [string, string][] = [["", "Any"], ["due", "Due today or earlier"], ...(leads(person) ? [["unassigned", "No one assigned"] as [string, string]] : [])];
  return layout(person, "Enquiries", html`
<form class="filters" method="get" action="/" role="search">
${input("q", "Search", filters.q, {}, { type: "search", hint: "Name, reference, phone or place" })}
${select("status", "Status", filters.status, [["", "Any"], ...Object.entries(statuses)], {})}
${select("type", "Type", filters.type, [["", "Any"], ...Object.entries(typeLabels)], {})}
${select("follow", "Follow-up", filters.follow, follow, {})}
<button>Show</button></form>
<div class="row"><p>${total === 1 ? "1 enquiry" : `${total} enquiries`}</p>${leads(person) && total > 0 && html`<form method="post" action="/export${query(active)}"><button class="plain">Export these as CSV</button></form>`}</div>
${rows.length > 0
    ? html`<div class="scroll" tabindex="0" role="region" aria-label="Enquiries"><table><thead><tr><th>Reference</th><th>Customer</th><th>Type</th><th>Location</th><th>Status</th><th>Assigned to</th><th>Follow up</th><th>Received</th></tr></thead><tbody>${rows.map((e) => html`<tr><td><a href="/enquiries/${e.reference}">${e.reference}</a></td><td>${e.full_name}${e.organisation && html`<small>${e.organisation}</small>`}</td><td>${typeLabels[e.type]}</td><td>${e.location}</td><td><span class="tag ${e.status}">${statuses[e.status]}</span></td><td>${e.owner_name ?? "No one"}</td><td>${day(e.follow_up_on)}</td><td>${when(e.submitted_at)}</td></tr>`)}</tbody></table></div>`
    : html`<p class="empty">${Object.values(active).some(Boolean) ? "No enquiry matches. Try fewer filters." : leads(person) ? "No enquiries yet. They appear here as soon as someone sends the form on the website." : "Nothing is assigned to you yet."}</p>`}
${pages(page, total, pageSize, (n) => `/${query({ ...active, page: n })}`)}`, "/", notice);
}

function enquiryPage(store: Store, person: Person, e: Enquiry, notice: string, errors: Errors = {}, form?: Form, note = "") {
  const v = form ?? (Object.fromEntries(Object.entries(e).map(([k, x]) => [k, String(x ?? "")])) as Form);
  const answers = Object.entries(JSON.parse(e.details) as Record<string, string>);
  const facts: [string, unknown][] = [
    ["Name", e.full_name], ["Organisation", e.organisation], ["Email", html`<a href="mailto:${e.email}">${e.email}</a>`], ["Phone or WhatsApp", html`<a href="tel:${e.phone.replace(/[^+\d]/g, "")}">${e.phone}</a>`],
    ["Preferred reply", e.contact_method], ["Location", e.location], ["Solution", e.solution], ["Product", e.product], ...answers, ["Message", html`<span class="message">${e.description}</span>`],
    ["Sent from", e.source], ["Agreed to marketing", e.marketing_consent ? "Yes" : "No"], ["Received", when(e.submitted_at)],
  ];
  const notes = store.notes(e);
  return layout(person, e.reference, html`
<p><a href="/">All enquiries</a></p>${errorList(errors)}
<div class="columns"><section aria-labelledby="sent"><h2 id="sent">What the customer sent</h2><dl>${facts.filter(([, value]) => value).map(([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl></section>
<div><section aria-labelledby="progress"><h2 id="progress">Progress</h2><form method="post" action="/enquiries/${e.reference}"><input type="hidden" name="version" value="${e.version}">
${select("status", "Status", v.status, Object.entries(statuses), errors)}
${leads(person) ? select("assigned_to", "Assigned to", v.assigned_to, people(store, e.assigned_to, "No one"), errors) : ""}
${select("urgency", "Urgency", v.urgency, [["", "Not set"], ...Object.entries(urgencies)], errors)}
${input("next_action", "Next action", v.next_action, errors)}
${input("follow_up_on", "Follow up on", v.follow_up_on, errors, { type: "date" })}
${input("survey_at", "Site survey, once agreed", v.survey_at, errors, { type: "datetime-local" })}
${input("fit", "Fit and project size", v.fit, errors)}
${input("quote_reference", "Quotation number", v.quote_reference, errors, { max: 60 })}
${input("outcome_reason", "Reason for the outcome", v.outcome_reason, errors, { hint: "Needed for won, lost and nurture", max: 300 })}
<button>Save progress</button></form></section>
<section aria-labelledby="notes"><h2 id="notes">Internal notes</h2>${notes.length > 0 ? html`<ol class="notes">${notes.map((n) => html`<li><p class="message">${n.text}</p><small>${n.author}, ${when(n.created_at)}</small></li>`)}</ol>` : html`<p>No notes yet.</p>`}
<form method="post" action="/enquiries/${e.reference}/note">${area("text", "Add a note", note, errors, "Please leave out passwords and login details")}<button class="plain">Add note</button></form></section>
${person.role === "owner" && html`<details><summary>Delete this enquiry</summary><form method="post" action="/enquiries/${e.reference}/delete">${input("confirm", `Type ${e.reference} to delete it and its notes for good`, "", errors)}<button class="danger">Delete for good</button></form></details>`}</div></div>`, "", notice);
}

function routingPage(store: Store, person: Person, notice: string, errors: Errors = {}, form?: Form, id: number | null = null) {
  const rules = store.rules();
  const rule = rules.find((r) => r.id === id);
  const v: Form = form ?? (rule ? Object.fromEntries(Object.entries({ ...rule, active: rule.active ? "yes" : "" }).map(([k, x]) => [k, String(x ?? "")])) : { position: "10", active: "yes" });
  return layout(person, "Routing", html`<p>The first active rule that fits a new enquiry decides who gets it. With no fitting rule, it waits under “No one assigned”.</p>
${rules.length > 0 && html`<div class="scroll" tabindex="0" role="region" aria-label="Rules"><table><thead><tr><th>Order</th><th>Type</th><th>Solution</th><th>Location contains</th><th>Assigned to</th><th>Also notify</th><th>Active</th><th>Actions</th></tr></thead><tbody>${rules.map((r) => html`<tr><td>${r.position}</td><td>${r.type ? typeLabels[r.type as EnquiryType] : "Any"}</td><td>${r.solution || "Any"}</td><td>${r.location_contains || "Any"}</td><td>${r.owner_name ?? "No one"}</td><td>${r.notify_email}</td><td>${r.active ? "Yes" : "No"}</td><td class="acts"><a href="/routing?edit=${r.id}">Edit<span class="hidden"> rule ${r.position}</span></a><form method="post" action="/routing/${r.id}/delete"><button class="link">Delete<span class="hidden"> rule ${r.position}</span></button></form></td></tr>`)}</tbody></table></div>`}
<section class="narrow" aria-labelledby="edit"><h2 id="edit">${rule ? "Change rule" : "Add a rule"}</h2>${errorList(errors)}<form method="post" action="/routing${rule && `/${rule.id}`}">
${input("position", "Order", v.position, errors, { type: "number", hint: "Rules are tried from the lowest number up" })}
${select("type", "Type of enquiry", v.type, [["", "Any"], ...Object.entries(typeLabels)], errors)}
${select("solution", "Solution", v.solution, [["", "Any"], ...solutionOptions.map((s): [string, string] => [s, s])], errors)}
${input("location_contains", "Location contains", v.location_contains, errors, { hint: "Such as Lagos. Leave empty for any location", max: 100 })}
${select("assign_to", "Assign to", v.assign_to, people(store, rule?.assign_to ?? null, "No one"), errors)}
${input("notify_email", "Also notify this address", v.notify_email, errors, { type: "email" })}
${tick("active", "Active", v.active === "yes")}<button>Save rule</button></form></section>`, "/routing", notice);
}

function peoplePage(store: Store, person: Person, notice: string, errors: Errors = {}, form?: Form, id: number | null = null) {
  const list = store.people();
  const chosen = list.find((p) => p.id === id);
  const v: Form = form ?? (chosen ? { name: chosen.name, role: chosen.role, active: chosen.active ? "yes" : "" } : {});
  return layout(person, "People", html`<p>Adding someone here gives them a role. They must also be allowed in the Cloudflare Access policy, which checks who they are when they sign in.</p>
<div class="scroll" tabindex="0" role="region" aria-label="People"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Actions</th></tr></thead><tbody>${list.map((p) => html`<tr><td>${p.name}</td><td>${p.email}</td><td>${roles[p.role].split(":")[0]}</td><td>${p.active ? "Yes" : "No"}</td><td><a href="/people?edit=${p.id}">Edit<span class="hidden"> ${p.name}</span></a></td></tr>`)}</tbody></table></div>
<section class="narrow" aria-labelledby="edit"><h2 id="edit">${chosen ? `Change ${chosen.email}` : "Add a person"}</h2>${errorList(errors)}<form method="post" action="/people${chosen && `/${chosen.id}`}">
${input("name", "Name", v.name, errors, { max: 100 })}
${!chosen && input("email", "Email they sign in with", v.email, errors, { type: "email" })}
${select("role", "Role", v.role, [...(chosen ? [] : [["", "Choose a role"] as [string, string]]), ...(Object.entries(roles) as [Role, string][])], errors)}
${chosen && tick("active", "Can sign in", v.active === "yes")}<button>Save person</button></form></section>`, "/people", notice);
}

function settingsPage(store: Store, person: Person, notice: string, errors: Errors = {}, form?: Form) {
  const s = store.settings();
  const v: Form = form ?? { emailOn: s.emailOn ? "yes" : "", emailFrom: s.emailFrom, notifyEmails: s.notifyEmails, acknowledgement: s.acknowledgement, deployHook: "" };
  return layout(person, "Settings", html`<section class="narrow" aria-labelledby="email"><h2 id="email">Email</h2><p>Turn this on only after the domain is set up under Email Sending in Cloudflare. Enquiries are saved here either way.</p>${errorList(errors)}<form method="post" action="/settings">
${tick("emailOn", "Send emails about new enquiries", v.emailOn === "yes")}
${input("emailFrom", "Send from", v.emailFrom, errors, { type: "email", hint: "An address on the domain set up in Cloudflare" })}
${area("notifyEmails", "Notify when no rule fits", v.notifyEmails, errors, "One or more addresses, separated by commas. The email holds the reference, never customer details", 1000)}
${area("acknowledgement", "Reply sent to the customer", v.acknowledgement, errors, "Leave empty to send none. {name} and {reference} are filled in. Do not promise a reply time", 2000)}
<h2>Website updates</h2><p>A deploy hook lets the admin rebuild the website after something is published. Create one in Cloudflare for the main branch, under the website’s Settings, Builds. Treat the link like a password.</p>
${input("deployHook", "Cloudflare deploy hook", v.deployHook, errors, { hint: s.deployHook ? "One is saved. Paste a new link only to replace it" : "Not set yet", max: 500 })}
<button>Save settings</button></form></section>`, "/settings", notice);
}

function activityPage(store: Store, person: Person, page: number) {
  const log = store.audit(page);
  return layout(person, "Activity", html`<p>Who did what. Nobody can change or delete these entries here. Customer details are never copied into them.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Activity"><table><thead><tr><th>When</th><th>Who</th><th>Action</th><th>What</th><th>Changes</th></tr></thead><tbody>${log.rows.map((a) => html`<tr><td>${when(a.at)}</td><td>${a.actor}</td><td>${a.action}</td><td>${a.subject}</td><td>${Object.entries(JSON.parse(a.changes) as Form).map(([k, x]) => `${k.replaceAll("_", " ")}: ${x || "none"}`).join(", ")}</td></tr>`)}</tbody></table></div>
${pages(log.page, log.total, log.size, (n) => `/activity?page=${n}`)}`, "/activity");
}

const notices: Record<string, string> = {
  saved: "Saved.", draft: "Draft saved. The website has not changed.", sent: "Sent for approval.", published: "Published.", discarded: "Draft discarded.", restored: "The earlier version is now a draft. Publish it to bring it back.",
  note: "Note added.", deleted: "Deleted.",
};

/** Answers one admin request. The caller has already confirmed the email address and that a change came from the admin itself. */
export function adminPage(store: Store, content: Content, request: AdminRequest, email: string, owners: string[]): AdminPage {
  const person = store.signIn(email, owners);
  if (!person) return { status: 403, body: layout(null, "No access yet", html`<p>You are signed in as ${email}, but this address has no role here. Ask an owner to add you under People.</p><p><a href="/cdn-cgi/access/logout">Sign out</a></p>`) };

  const url = new URL(request.url);
  const form = Object.fromEntries(request.form) as Form;
  const post = request.method === "POST";
  const [, section = "", id = "", action = ""] = url.pathname.split("/");
  const params = url.searchParams;
  const notice = notices[params.get("done") ?? ""] ?? "";
  const number = /^\d{1,15}$/.test(id) ? Number(id) : null;
  const go = (location: string): AdminPage => ({ status: 303, location });
  const missing: AdminPage = { status: 404, body: layout(person, "Not found", html`<p>This page does not exist, or you do not have access to it.</p><p><a href="/">All enquiries</a></p>`) };
  const answer = (errors: Errors, done: string, again: () => string): AdminPage => (Object.keys(errors).length ? { status: 422, body: again() } : go(done));

  const filters: Filters = { q: params.get("q")?.trim() || undefined, status: params.get("status") || undefined, type: params.get("type") || undefined, follow: params.get("follow") || undefined, page: Number(params.get("page")) || 1 };
  if (section === "content" && writes(person)) return contentPage(store, content, person, { action: id, second: action, params, post, form, file: request.file, notice }) ?? missing;
  // Someone who only writes content has no enquiries to see.
  if (!section && !post && !leads(person) && writes(person)) return go("/content");
  if (!section && !post) return { status: 200, body: enquiryList(store, person, filters, notice) };
  if (section === "export" && post && leads(person)) return { status: 200, body: store.exportCsv(person, filters), download: `enquiries-${new Date(store.now()).toISOString().slice(0, 10)}.csv` };

  if (section === "enquiries") {
    const enquiry = store.enquiry(person, id);
    if (!enquiry) return missing;
    const here = `/enquiries/${enquiry.reference}`;
    if (!post) return action ? missing : { status: 200, body: enquiryPage(store, person, enquiry, notice) };
    if (!action) {
      const errors = store.update(person, enquiry, form);
      // After a clash the page shows what the other person saved, so their work is not overwritten by mistake.
      return answer(errors, `${here}?done=saved`, () => enquiryPage(store, person, enquiry, "", errors, errors.form ? undefined : form));
    }
    if (action === "note") {
      const errors = store.addNote(person, enquiry, form.text ?? "");
      return answer(errors, `${here}?done=note`, () => enquiryPage(store, person, enquiry, "", errors));
    }
    if (action === "delete" && person.role === "owner") {
      if (form.confirm?.trim() !== enquiry.reference) {
        const errors = { confirm: `Type ${enquiry.reference} exactly to delete it` };
        return answer(errors, "", () => enquiryPage(store, person, enquiry, "", errors));
      }
      store.deleteEnquiry(person, enquiry);
      return go("/?done=deleted");
    }
    return missing;
  }

  const edit = Number(params.get("edit")) || null;
  if (section === "routing" && leads(person)) {
    if (!post) return id ? missing : { status: 200, body: routingPage(store, person, notice, {}, undefined, edit) };
    if (id && !store.rules().some((r) => r.id === number)) return missing;
    if (action === "delete" && number !== null) {
      store.deleteRule(person, number);
      return go("/routing?done=deleted");
    }
    const errors = store.saveRule(person, number, form);
    return answer(errors, "/routing?done=saved", () => routingPage(store, person, "", errors, form, number));
  }
  if (section === "activity" && !post && leads(person)) return { status: 200, body: activityPage(store, person, filters.page ?? 1) };
  if (section === "people" && person.role === "owner") {
    if (!post) return id ? missing : { status: 200, body: peoplePage(store, person, notice, {}, undefined, edit) };
    if (id && number === null) return missing;
    const errors = store.savePerson(person, number, form);
    return answer(errors, "/people?done=saved", () => peoplePage(store, person, "", errors, form, number));
  }
  if (section === "settings" && !id && person.role === "owner") {
    if (!post) return { status: 200, body: settingsPage(store, person, notice) };
    const errors = store.saveSettings(person, form);
    return answer(errors, "/settings?done=saved", () => settingsPage(store, person, "", errors, form));
  }
  return missing;
}
