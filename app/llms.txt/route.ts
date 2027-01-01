import { business, siteUrl } from "@/lib/config";
import { faqs } from "@/lib/content";
import { listedRoutes } from "@/lib/routes";

export const dynamic = "force-static";

/** A plain-text guide to the site for AI agents, in the llms.txt format. */
export function GET() {
  const link = (r: (typeof listedRoutes)[number]) => `- [${r.title}](${new URL(r.path, siteUrl).href}): ${r.description}`;
  const group = (title: string, test: (path: string) => boolean) => `## ${title}\n\n${listedRoutes.filter((r) => test(r.path)).map(link).join("\n")}`;
  const under = (base: string) => (path: string) => path === base || path.startsWith(`${base}/`);
  const contact = [["Phone", business.phone], ["WhatsApp", business.whatsapp], ["Email", business.email], ["Service area", business.coverage]].filter(([, value]) => value);

  const text = [
    `# ${business.name}`,
    `> ${business.name} is a supplier and installer of Hikvision and Dahua CCTV, access control and intercom systems, serving all of Nigeria. It specialises in Hikvision. It also designs and maintains them. It is the security engineering and systems integration business of ${business.parent}, Nigeria.`,
    "It is an independent business. It does not claim to be an authorised Hikvision or Dahua partner, distributor or reseller. Prices are not published. They are given in a quotation.",
    `## Contact\n\n${[...contact.map(([label, value]) => `- ${label}: ${value}`), `- Contact page: ${new URL("/contact", siteUrl).href}`].join("\n")}`,
    group("Products", under("/products")),
    group("Solutions", under("/solutions")),
    group("Industries", under("/industries")),
    group("Services", under("/services")),
    group("Company and resources", (path) => ["/about", "/resources"].includes(path)),
    `## Common questions\n\n${faqs.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}`,
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
