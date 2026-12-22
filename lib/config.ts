import { contact as contactEdits } from "./published.ts";

const edited = contactEdits.contact ?? {};
const clean = (value: string | undefined) => value?.trim() || null;

/** Business details come from the environment. Nothing here is guessed: a missing value stays null and shows as a placeholder. */
export const business = {
  name: "Haelsoft Security",
  parent: "Haelsoft Digital Limited",
  descriptor: "Security Engineering & Systems Integration",
  phone: edited.phone ?? clean(process.env.NEXT_PUBLIC_PHONE),
  whatsapp: edited.whatsapp ?? clean(process.env.NEXT_PUBLIC_WHATSAPP),
  email: edited.email ?? clean(process.env.NEXT_PUBLIC_EMAIL),
  coverage: edited.coverage ?? clean(process.env.NEXT_PUBLIC_COVERAGE),
};

export const siteUrl = clean(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000";
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

/** True only in the standalone review copy, which has no server behind it. */
export const isPreview = process.env.NEXT_PUBLIC_PREVIEW === "1";
export const asset = (path: string) => (isPreview ? `.${path}` : path);

/** Links between pages. The review copy is one file, so there each page is a named view such as #p-solutions-video-surveillance. */
export const pageHash = (path: string) => `p${path === "/" ? "-home" : path.replaceAll("/", "-")}`;
export const to = (path: string) => (isPreview ? `#${pageHash(path)}` : path);

export const phoneHref = business.phone ? `tel:${business.phone.replace(/[^\d+]/g, "")}` : null;
export const whatsappHref = business.whatsapp ? `https://wa.me/${business.whatsapp.replace(/\D/g, "")}` : null;

export const contactRows = [
  { label: "Phone", value: business.phone, href: phoneHref },
  { label: "WhatsApp", value: business.whatsapp, href: whatsappHref },
  { label: "Email", value: business.email, href: business.email ? `mailto:${business.email}` : null },
  { label: "Service area", value: business.coverage, href: null },
];
