import { families, industries, solutions } from "./content.ts";
import { familyDetails, familySlugs, guides, industryDetails, services, solutionDetails } from "./details.ts";
import { modelDetails } from "./model-details.ts";
import { brandOf, models, type Model } from "./models.ts";

/** A draft page stays open to visitors but out of search results, the sitemap and llms.txt. */
export type Route = { path: string; title: string; description: string; draft?: true };

export const solutionPath = (id: keyof typeof solutionDetails) => `/solutions/${solutionDetails[id].slug}`;
export const industryPath = (id: string) => `/industries/${industryDetails[id].slug}`;
export const familyPath = (name: string) => `/products/${familySlugs[name]}`;
export const modelPath = (model: Pick<Model, "family" | "slug">) => `/products/${model.family}/${model.slug}`;

export const dahuaPath = "/products/dahua";

const first = (text: string) => text.split(/(?<=\.)\s/)[0];

/** What we supply in each product family, as a buyer would search for it. */
const supplied: Record<string, string> = {
  "video-surveillance": "CCTV and network cameras",
  traffic: "traffic and number plate cameras",
  "hd-analog": "HD analog cameras",
  "recording-storage": "recorders and storage",
  "access-control": "access control systems",
  "video-intercom": "video intercoms",
  "intrusion-alarm": "intrusion alarms",
  networking: "networking equipment",
  software: "security software",
};

/** The brands with at least one listed product in a family. Hikvision is supplied in all of them. */
const brandsIn = (family: string) => (models.some((m) => m.family === family && brandOf(m) === "Dahua") ? "Hikvision and Dahua" : "Hikvision");

/** Search titles for the services people look for by a more specific name. */
const serviceTitles: Record<string, string> = {
  "system-design": "Security system design in Nigeria",
  supply: "Hikvision and Dahua equipment supply in Nigeria",
  installation: "CCTV and access control installation in Nigeria",
  maintenance: "CCTV maintenance and support in Nigeria",
};

/** Every page of the site. Metadata, the sitemap and the review copy all read from this list. */
export const routes: Route[] = [
  { path: "/", title: "Hikvision CCTV Supplier in Nigeria | Haelsoft Security", description: "Haelsoft Security supplies and installs Hikvision and Dahua CCTV, access control and intercom systems for homes, businesses and resellers across Nigeria." },
  { path: "/about", title: "About our Hikvision supply and installation team", description: "Haelsoft Security, part of Haelsoft Digital Limited, supplies and installs Hikvision security systems for homes, businesses and resellers across Nigeria." },
  { path: "/products", title: "Hikvision and Dahua products in Nigeria", description: "Browse Hikvision and Dahua cameras, recorders, access control and intercom products supplied across Nigeria, compare datasheet facts and request a quotation." },
  { path: dahuaPath, title: "Dahua CCTV products in Nigeria", description: "Dahua cameras, network recorders, PoE switches, power supplies and cable supplied across Nigeria by Haelsoft Security. Search by model number and request a quotation." },
  ...families.map((f) => ({ path: familyPath(f.name), title: `${brandsIn(familySlugs[f.name])} ${supplied[familySlugs[f.name]]} in Nigeria`, description: `Haelsoft Security supplies ${brandsIn(familySlugs[f.name])} ${supplied[familySlugs[f.name]]} across Nigeria. ${first(familyDetails[familySlugs[f.name]].overview)}` })),
  ...models.filter((m) => m.slug).map((m) => ({ path: modelPath(m), title: `${brandOf(m)} ${m.model} ${m.title}`, description: `${modelDetails[m.slug!] ? first(modelDetails[m.slug!].summary) : `${brandOf(m)} ${m.title}, model ${m.model}.`} Ask Haelsoft Security for a quotation, with supply across Nigeria.` })),
  { path: "/solutions", title: "Hikvision security solutions in Nigeria", description: "CCTV, access control, intercom, alarm and monitoring solutions built on Hikvision equipment, designed, supplied and installed across Nigeria." },
  ...solutions.map((s) => ({ path: solutionPath(s.id), title: `${s.name} solutions in Nigeria`, description: `${s.outcome} Haelsoft Security designs, supplies and installs the system anywhere in Nigeria.` })),
  { path: "/industries", title: "CCTV and security systems by industry in Nigeria", description: "Hikvision CCTV and access control for estates, offices, banks, schools, hospitals, hotels, shops, factories and other sites across Nigeria." },
  ...industries.map((i) => ({ path: industryPath(i.id), title: `CCTV and security for ${i.name.toLowerCase()} in Nigeria`, description: `${i.challenge} Haelsoft Security supplies and installs Hikvision systems across Nigeria.` })),
  { path: "/services", title: "CCTV supply, installation and maintenance in Nigeria", description: "Consultation, system design, Hikvision and Dahua supply, installation, integration, training, maintenance and upgrades for security systems across Nigeria." },
  ...services.map((s) => ({ path: `/services/${s.slug}`, title: serviceTitles[s.slug] ?? `${s.name} for security systems in Nigeria`, description: `${s.summary} Available across Nigeria from Haelsoft Security.` })),
  { path: "/projects", title: "Projects", description: "What a Haelsoft Security case study includes, and why we publish only with the client’s written permission.", draft: true },
  { path: "/resources", title: "CCTV guides, datasheets and storage calculator", description: "Hikvision and Dahua datasheets, a CCTV storage calculator, planning guides and answers to common questions from Haelsoft Security in Nigeria." },
  ...guides.map((g) => ({ path: `/resources/${g.slug}`, title: g.title, description: g.summary, draft: true as const })),
  { path: "/contact", title: "Contact a Hikvision supplier in Nigeria", description: "Call, WhatsApp or email Haelsoft Security for a Hikvision or Dahua quotation, a site survey, maintenance or a reseller enquiry, anywhere in Nigeria." },
  { path: "/privacy", title: "Privacy", description: "What this website collects when you send an enquiry, and why.", draft: true },
];

export const listedRoutes = routes.filter((r) => !r.draft);
export const routeFor = (path: string) => routes.find((r) => r.path === path);
