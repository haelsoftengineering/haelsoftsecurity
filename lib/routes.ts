import { families, industries, solutions } from "./content.ts";
import { familyDetails, familySlugs, guides, industryDetails, services, solutionDetails } from "./details.ts";
import { modelDetails } from "./model-details.ts";
import { models, type Model } from "./models.ts";

/** A draft page stays open to visitors but out of search results, the sitemap and llms.txt. */
export type Route = { path: string; title: string; description: string; draft?: true };

export const solutionPath = (id: keyof typeof solutionDetails) => `/solutions/${solutionDetails[id].slug}`;
export const industryPath = (id: string) => `/industries/${industryDetails[id].slug}`;
export const familyPath = (name: string) => `/products/${familySlugs[name]}`;
export const modelPath = (model: Pick<Model, "family" | "slug">) => `/products/${model.family}/${model.slug}`;

const first = (text: string) => text.split(/(?<=\.)\s/)[0];

/** Every page of the site. Metadata, the sitemap and the review copy all read from this list. */
export const routes: Route[] = [
  { path: "/", title: "Haelsoft Security | Security engineering and systems integration in Nigeria", description: "Hikvision-focused video surveillance, access control and integrated security systems, designed, installed and maintained for homes, businesses and critical facilities in Nigeria." },
  { path: "/about", title: "About us", description: "Haelsoft Security is the security engineering and systems integration business of Haelsoft Digital Limited, focused on Hikvision technology." },
  { path: "/products", title: "Hikvision products", description: "Browse Hikvision product families and camera models, compare datasheet facts and request a quotation." },
  ...families.map((f) => ({ path: familyPath(f.name), title: `Hikvision ${f.name.charAt(0).toLowerCase()}${f.name.slice(1)}`.replace("hD", "HD"), description: first(familyDetails[familySlugs[f.name]].overview) })),
  ...models.filter((m) => m.slug).map((m) => ({ path: modelPath(m), title: `${m.model} ${m.title}`, description: modelDetails[m.slug!]?.summary ?? `Hikvision ${m.title}, model ${m.model}. Ask Haelsoft Security to confirm the specification, price and availability.` })),
  { path: "/solutions", title: "Security solutions", description: "Seven security solutions explained by the problem they solve, the equipment involved and what must be planned." },
  ...solutions.map((s) => ({ path: solutionPath(s.id), title: s.name, description: s.outcome })),
  { path: "/industries", title: "Industries", description: "How security priorities differ between estates, offices, schools, hospitals, factories and other sites." },
  ...industries.map((i) => ({ path: industryPath(i.id), title: `Security for ${i.name.toLowerCase()}`, description: i.challenge })),
  { path: "/services", title: "Services", description: "Consultation, system design, supply, installation, integration, training, maintenance and upgrades for security systems." },
  ...services.map((s) => ({ path: `/services/${s.slug}`, title: s.name, description: s.summary })),
  { path: "/projects", title: "Projects", description: "What a Haelsoft Security case study includes, and why we publish only with the client’s written permission.", draft: true },
  { path: "/resources", title: "Resources", description: "Guides, datasheets, a storage calculator and answers to common questions about security systems." },
  ...guides.map((g) => ({ path: `/resources/${g.slug}`, title: g.title, description: g.summary, draft: true as const })),
  { path: "/contact", title: "Contact", description: "Request a quote, book a site survey, ask for maintenance or send a partner enquiry." },
  { path: "/privacy", title: "Privacy", description: "What this website collects when you send an enquiry, and why.", draft: true },
];

export const listedRoutes = routes.filter((r) => !r.draft);
export const routeFor = (path: string) => routes.find((r) => r.path === path);
