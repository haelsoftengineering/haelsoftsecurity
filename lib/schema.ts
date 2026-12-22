/**
 * What the editor can change, field by field. Every value is kept as plain text, the way an editor types it.
 * `read` turns that text into what the pages need, and `write` does the reverse.
 */
export type Doc = Record<string, string>;
export type Kind = "product" | "page" | "faq" | "family" | "solution" | "industry" | "service" | "guide" | "contact";
export type FieldKind = "text" | "area" | "list" | "pairs" | "specs" | "sections" | "choice" | "yes" | "date" | "number" | "url" | "email" | "phone" | "image";
export type DocField = { name: string; label: string; kind: FieldKind; required?: boolean; hint?: string; max?: number; options?: readonly string[] };
type KindInfo = { label: string; one: string; intro: string; canAdd?: boolean; fields: DocField[] };

export const shapes = ["Bullet", "Turret", "Dome", "Pan and tilt", "Checkpoint camera", "Number plate camera", "Traffic flow camera", "Incident detection camera", "Container number camera", "Axle counting camera", "Mobile system"] as const;
export const familyNames = {
  "video-surveillance": "Video surveillance", traffic: "Traffic and number plates", "hd-analog": "HD analog video", "recording-storage": "Recording and storage",
  "access-control": "Access control", "video-intercom": "Video intercom", "intrusion-alarm": "Intrusion alarm", networking: "Networking and transmission", software: "Software and platforms",
} as const;

const lines = "One per line";
const pairHint = "One per line, as: Name | Text";
const list = (name: string, label: string): DocField => ({ name, label, kind: "list", required: true, hint: lines });
const area = (name: string, label: string, max = 600): DocField => ({ name, label, kind: "area", required: true, max });
const pairs = (name: string, label: string): DocField => ({ name, label, kind: "pairs", required: true, hint: pairHint });
const searchTitle: DocField = { name: "title", label: "Search title", kind: "text", required: true, max: 120, hint: "Shown in Google results and the browser tab. About 60 letters fit" };

export const kinds: Record<Kind, KindInfo> = {
  product: {
    label: "Products", one: "product", canAdd: true,
    intro: "A product can be published only with its exact model number, its source document and the date someone checked it. Copy facts from the datasheet for that exact model, never from a similar one.",
    fields: [
      { name: "model", label: "Exact model number", kind: "text", required: true, hint: "As printed on Hikvision’s datasheet" },
      { name: "title", label: "Name", kind: "text", required: true, max: 120 },
      { name: "family", label: "Product family", kind: "choice", required: true, options: Object.keys(familyNames) },
      { name: "shape", label: "Shape or type", kind: "choice", required: true, options: shapes },
      { name: "technology", label: "Technology", kind: "text", required: true, max: 60, hint: "Such as ColorVu. Visitors filter by this" },
      { name: "use", label: "Main use", kind: "text", required: true, max: 60, hint: "Such as Perimeter. Visitors filter by this" },
      { name: "megapixels", label: "Megapixels", kind: "number", hint: "Leave empty if the datasheet does not say" },
      { name: "image", label: "Picture", kind: "image", required: true },
      { name: "facts", label: "Key facts for the card", kind: "list", hint: "One per line, three at most" },
      { name: "summary", label: "Summary", kind: "area", max: 600 },
      { name: "features", label: "Features", kind: "list", hint: lines },
      { name: "specs", label: "Specifications", kind: "specs", hint: "Start each group with # and its name, then one line for each fact, as: Lens | Fixed, 2.8 mm" },
      { name: "uses", label: "Where it fits", kind: "list", hint: lines },
      { name: "note", label: "Note for the customer", kind: "area", max: 600 },
      { name: "source", label: "Source document", kind: "text", required: true, max: 400, hint: "The datasheet’s file name or web address" },
      { name: "reviewed", label: "Checked against the source on", kind: "date", required: true },
      { name: "datasheetDate", label: "Date on the datasheet", kind: "text", max: 40, hint: "Such as 30 June 2026" },
      { name: "datasheetUrl", label: "Link to the datasheet at Hikvision", kind: "url" },
      { name: "hidden", label: "Hide this product from the website", kind: "yes" },
    ],
  },
  page: {
    label: "Search settings", one: "page", intro: "How each page appears in Google and to AI agents.",
    fields: [searchTitle, { name: "description", label: "Search description", kind: "area", required: true, max: 320, hint: "About 155 letters fit in Google results" }, { name: "draft", label: "Keep this page out of search", kind: "yes" }],
  },
  faq: { label: "Questions", one: "question", canAdd: true, intro: "Common questions, shown on the resources page and beside related solutions.", fields: [{ name: "q", label: "Question", kind: "text", required: true }, area("a", "Answer", 1200)] },
  family: { label: "Product families", one: "product family", intro: "The page for each product family.", fields: [{ name: "items", label: "Short list for the menu and cards", kind: "text", required: true }, area("overview", "Overview", 800), pairs("types", "Types"), list("uses", "Where they are used"), list("tell", "What to tell us")] },
  solution: { label: "Solutions", one: "solution", intro: "The page for each solution.", fields: [area("outcome", "Result for the customer", 300), area("challenge", "The problem", 800), { name: "uses", label: "Equipment, in short", kind: "text", required: true }, { name: "checks", label: "What we check, in short", kind: "text", required: true }, list("where", "Where it is used"), pairs("chain", "How the parts connect"), pairs("plan", "What must be planned")] },
  industry: { label: "Industries", one: "industry", intro: "The page for each industry.", fields: [area("challenge", "The challenge", 400), area("planShort", "A typical plan", 300), area("consider", "What to settle early", 300), pairs("cases", "Examples"), list("plan", "Before you decide")] },
  service: { label: "Services", one: "service", intro: "The page for each service.", fields: [area("summary", "Summary", 400), list("includes", "What it includes"), area("gives", "What the customer receives", 300), area("ask", "What we ask for", 300)] },
  guide: { label: "Guides", one: "guide", canAdd: true, intro: "A guide stays out of search until an engineer has reviewed it.", fields: [{ name: "title", label: "Title", kind: "text", required: true, max: 120 }, area("summary", "Summary", 300), { name: "minutes", label: "Minutes to read", kind: "number", required: true }, { name: "sections", label: "Text", kind: "sections", required: true, max: 12_000, hint: "Start each section with # and its heading. Each line below it is one paragraph" }, { name: "approved", label: "An engineer has reviewed this guide", kind: "yes" }] },
  contact: { label: "Contact details", one: "contact details", intro: "Shown in the header, the footer and on the contact page.", fields: [{ name: "phone", label: "Phone", kind: "phone", required: true }, { name: "whatsapp", label: "WhatsApp", kind: "phone", required: true }, { name: "email", label: "Email", kind: "email", required: true }, { name: "coverage", label: "Service area", kind: "text", required: true }] },
};

export const isKind = (value: unknown): value is Kind => typeof value === "string" && Object.hasOwn(kinds, value);
export const slugify = (text: string) => text.toLowerCase().replace(/[()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Pairs and facts are typed as "Name | Text". Only the first bar counts, so the text may hold more. */
const split = (line: string): [string, string] => {
  const at = line.indexOf("|");
  return at < 0 ? [line.trim(), ""] : [line.slice(0, at).trim(), line.slice(at + 1).trim()];
};
const groups = (text: string) => {
  const found: { heading: string; lines: string[] }[] = [];
  for (const line of read.list(text)) {
    if (line.startsWith("#")) found.push({ heading: line.replace(/^#+\s*/, ""), lines: [] });
    else if (found.length) found.at(-1)!.lines.push(line);
    else found.push({ heading: "", lines: [line] });
  }
  return found;
};

export const read = {
  list: (text = "") => text.split("\n").map((line) => line.trim()).filter(Boolean),
  pairs: (text = "") => read.list(text).map((line) => ({ name: split(line)[0], text: split(line)[1] })),
  specs: (text = "") => groups(text).map((g) => ({ group: g.heading, rows: g.lines.map(split) })),
  sections: (text = "") => groups(text).map((g) => ({ heading: g.heading, text: g.lines })),
};
export const write = {
  list: (items: string[]) => items.join("\n"),
  pairs: (items: { name: string; text: string }[]) => items.map((i) => `${i.name} | ${i.text}`).join("\n"),
  specs: (items: { group: string; rows: [string, string][] }[]) => items.map((g) => [`# ${g.group}`, ...g.rows.map((r) => r.join(" | "))].join("\n")).join("\n"),
  sections: (items: { heading: string; text: string[] }[]) => items.map((s) => [`# ${s.heading}`, ...s.text].join("\n")).join("\n"),
};

/** Words that claim a status which only Hikvision can grant. */
export const claim = /\b(authori[sz]ed|official|certified|accredited|dealers?|distributors?|partners?)\b/i;

/** Problems that stop a document from being published. A draft may still be saved with them. */
export function problems(kind: Kind, doc: Doc) {
  const found: Record<string, string> = {};
  for (const f of kinds[kind].fields) {
    const value = doc[f.name] ?? "";
    if (!value) {
      if (f.required) found[f.name] = `${f.label} is missing`;
      continue;
    }
    if (f.kind === "choice" && !f.options!.includes(value)) found[f.name] = `Choose one of the listed options for ${f.label.toLowerCase()}`;
    if (f.kind === "number" && !(Number(value) > 0 && Number(value) < 1000)) found[f.name] = `${f.label} must be a number`;
    if (f.kind === "date" && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)))) found[f.name] = `${f.label} must be a date`;
    if (f.kind === "url" && !(URL.canParse(value) && new URL(value).protocol === "https:")) found[f.name] = `${f.label} must start with https://`;
    if (f.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) found[f.name] = `${f.label} must be one email address`;
    if (f.kind === "phone" && !/^\+\d{8,15}$/.test(value.replace(/[\s().-]/g, ""))) found[f.name] = `${f.label} must start with the country code, such as +234`;
    if (f.kind === "image" && !/^[a-z0-9-]+$/.test(value)) found[f.name] = "Choose a picture";
    if (f.kind === "pairs" && read.pairs(value).some((p) => !p.name || !p.text)) found[f.name] = `Every line of ${f.label.toLowerCase()} needs a name, a bar and a text`;
    if (f.kind === "specs" && read.specs(value).some((g) => !g.group || !g.rows.length || g.rows.some((r) => !r[0] || !r[1]))) found[f.name] = "Every group of specifications needs a # name, and every line a bar between the label and the value";
    if (f.kind === "sections" && read.sections(value).some((s) => !s.heading || !s.text.length)) found[f.name] = "Every section needs a # heading and at least one paragraph";
  }
  if (kind === "product") {
    if (read.list(doc.facts).length > 3) found.facts = "Give three key facts at most";
    if (doc.reviewed && Date.parse(doc.reviewed) > Date.now() + 86_400_000) found.reviewed = "The check date cannot be in the future";
    // A detail page needs both, so a half-filled one is never shown.
    if (doc.specs && !doc.summary) found.summary = "Add a summary, because this product has specifications";
    for (const name of ["features", "specs", "uses"]) if (doc.summary && !doc[name]) found[name] = `Add ${name === "specs" ? "specifications" : name === "uses" ? "where it fits" : name}, because this product has a summary`;
    if (doc.summary && !doc.datasheetDate) found.datasheetDate = "Add the date on the datasheet, because this product has a summary";
  }
  return found;
}
