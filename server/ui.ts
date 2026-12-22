import { kinds, type Kind } from "../lib/schema.ts";
import { canEdit } from "./content.ts";
import { html, type Html } from "./html.ts";
import type { Person } from "./store.ts";

export type Form = Record<string, string>;
export type Errors = Record<string, string>;

export const when = (iso: string) => new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(iso));
export const day = (date: string) => (date ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(date)) : "");
export const leads = (person: Person) => person.role === "owner" || person.role === "manager";

export const writes = (person: Person) => (Object.keys(kinds) as Kind[]).some((kind) => canEdit(person, kind));

export function layout(person: Person | null, title: string, body: Html, current = "", notice = "") {
  const works = person && (leads(person) || person.role === "sales" || person.role === "support");
  const links = person ? [...(works ? [["/", "Enquiries"]] : []), ...(writes(person) ? [["/content", "Website"]] : []), ...(leads(person) ? [["/routing", "Routing"], ["/activity", "Activity"]] : []), ...(person.role === "owner" ? [["/people", "People"], ["/settings", "Settings"]] : [])] : [];
  return html`<!doctype html>
<html lang="en-NG"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Haelsoft Security admin</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/admin.css"></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="bar"><a class="brand" href="/"><b>Haelsoft Security</b> admin</a>${person && html`<nav aria-label="Main">${links.map(([href, label]) => html`<a href="${href}"${href === current && html` aria-current="page"`}>${label}</a>`)}</nav><span class="who">${person.name} <a href="/cdn-cgi/access/logout">Sign out</a></span>`}</div></header>
<main id="main"><h1>${title}</h1>${notice && html`<p class="notice" role="status">${notice}</p>`}${body}</main></body></html>`.text;
}

export const errorList = (errors: Errors) => {
  const found = Object.entries(errors);
  return found.length > 0 && html`<div class="problem" role="alert"><b>Nothing was saved.</b><ul>${found.map(([name, text]) => html`<li>${name === "form" ? text : html`<a href="#f-${name}">${text}</a>`}</li>`)}</ul></div>`;
};

/** One labelled field, joined to its hint and its error for screen readers. */
export function field(name: string, label: string, errors: Errors, control: (attributes: Html) => Html, hint = "") {
  const described = [hint && `f-${name}-hint`, errors[name] && `f-${name}-error`].filter(Boolean).join(" ");
  const attributes = html`id="f-${name}" name="${name}"${described && html` aria-describedby="${described}"`}${errors[name] && html` aria-invalid="true"`}`;
  return html`<div class="field"><label for="f-${name}">${label}</label>${hint && html`<small id="f-${name}-hint">${hint}</small>`}${control(attributes)}${errors[name] && html`<span class="error" id="f-${name}-error">${errors[name]}</span>`}</div>`;
}
export const input = (name: string, label: string, value: unknown, errors: Errors, { type = "text", hint = "", max = 200 } = {}) =>
  field(name, label, errors, (a) => html`<input type="${type}" ${a} value="${value}"${["text", "email"].includes(type) && html` maxlength="${max}"`}>`, hint);
export const area = (name: string, label: string, value: unknown, errors: Errors, hint = "", max = 4000, rows = 4) => field(name, label, errors, (a) => html`<textarea rows="${rows}" maxlength="${max}" ${a}>\n${value}</textarea>`, hint);
export const select = (name: string, label: string, value: unknown, options: [string | number, string][], errors: Errors, hint = "") =>
  field(name, label, errors, (a) => html`<select ${a}>${options.map(([id, text]) => html`<option value="${id}"${String(id) === String(value ?? "") && html` selected`}>${text}</option>`)}</select>`, hint);
export const tick = (name: string, label: string, on: boolean) => html`<div class="tick"><input type="checkbox" id="f-${name}" name="${name}" value="yes"${on && html` checked`}><label for="f-${name}">${label}</label></div>`;
export const query = (values: Record<string, string | number | undefined>) => {
  const text = new URLSearchParams(Object.entries(values).flatMap(([k, v]) => (v ? [[k, String(v)]] : []))).toString();
  return text ? `?${text}` : "";
};
export const pages = (page: number, total: number, size: number, link: (page: number) => string) =>
  total > size && html`<nav class="pages" aria-label="Pages">${page > 1 && html`<a href="${link(page - 1)}">Newer</a>`}<span>Page ${page} of ${Math.ceil(total / size)}</span>${page * size < total && html`<a href="${link(page + 1)}">Older</a>`}</nav>`;
