import { business } from "./config.ts";
import { faqs, families, industries, solutions } from "./content.ts";
import { approvedGuides, familyDetails, familySlugs, guides, industryDetails, services, solutionDetails } from "./details.ts";
import { modelDetails } from "./model-details.ts";
import { models } from "./models.ts";
import { routes } from "./routes.ts";
import { write, type Doc, type Kind } from "./schema.ts";

/** Everything the website shows now, in the form the editor uses. The admin starts each edit from here. */
export function currentDocuments(contact: Record<string, string> = {}): Record<Kind, Record<string, { name: string; path?: string; doc: Doc }>> {
  const yes = (on: unknown): string => (on ? "yes" : "");
  return {
    product: Object.fromEntries(models.map((m) => {
      const d = m.slug ? modelDetails[m.slug] : undefined;
      const doc: Doc = {
        model: m.model ?? "", title: m.title, family: m.family, shape: m.shape, technology: m.technology, use: m.use, megapixels: String(m.megapixels ?? ""), image: m.image, facts: write.list(m.facts),
        summary: d?.summary ?? "", features: write.list(d?.features ?? []), specs: write.specs(d?.specs ?? []), uses: write.list(d?.uses ?? []), note: d?.note ?? "",
        source: m.source, reviewed: m.reviewed, datasheetDate: d?.datasheet.date ?? "", datasheetUrl: d?.datasheet.url ?? "", hidden: "",
      };
      return [m.key, { name: m.model ? `${m.model} ${m.title}` : `${m.title} (model number missing)`, path: m.slug && `/products/${m.family}/${m.slug}`, doc }];
    })),
    page: Object.fromEntries(routes.map((r) => [r.path, { name: r.path === "/" ? "Home" : r.path, path: r.path, doc: { title: r.title, description: r.description, draft: yes(r.draft) } }])),
    faq: Object.fromEntries(faqs.map((f) => [f.key, { name: f.q, path: "/resources", doc: { q: f.q, a: f.a } }])),
    family: Object.fromEntries(families.map((f) => {
      const slug = familySlugs[f.name];
      const d = familyDetails[slug];
      return [slug, { name: f.name, path: `/products/${slug}`, doc: { items: f.items, overview: d.overview, types: write.pairs(d.types), uses: write.list(d.uses), tell: write.list(d.tell) } }];
    })),
    solution: Object.fromEntries(solutions.map((s) => {
      const d = solutionDetails[s.id];
      return [s.id, { name: s.name, path: `/solutions/${d.slug}`, doc: { outcome: s.outcome, challenge: d.challenge, uses: s.uses, checks: s.checks, where: write.list(d.where), chain: write.pairs(d.chain), plan: write.pairs(d.plan.map((p) => ({ name: p.topic, text: p.text }))) } }];
    })),
    industry: Object.fromEntries(industries.map((i) => {
      const d = industryDetails[i.id];
      return [i.id, { name: i.name, path: `/industries/${d.slug}`, doc: { challenge: i.challenge, planShort: i.plan, consider: i.consider, cases: write.pairs(d.cases), plan: write.list(d.plan) } }];
    })),
    service: Object.fromEntries(services.map((s) => [s.slug, { name: s.name, path: `/services/${s.slug}`, doc: { summary: s.summary, includes: write.list(s.includes), gives: s.gives, ask: s.ask } }])),
    guide: Object.fromEntries(guides.map((g) => [g.slug, { name: g.title, path: `/resources/${g.slug}`, doc: { title: g.title, summary: g.summary, minutes: String(g.minutes), sections: write.sections(g.sections), approved: yes(approvedGuides.has(g.slug)) } }])),
    contact: { contact: { name: "Contact details", path: "/contact", doc: { phone: business.phone ?? contact.NEXT_PUBLIC_PHONE ?? "", whatsapp: business.whatsapp ?? contact.NEXT_PUBLIC_WHATSAPP ?? "", email: business.email ?? contact.NEXT_PUBLIC_EMAIL ?? "", coverage: business.coverage ?? contact.NEXT_PUBLIC_COVERAGE ?? "" } } },
  };
}
