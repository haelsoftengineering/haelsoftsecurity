import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/page";
import { pages } from "@/components/pages";
import { business, siteUrl } from "@/lib/config";
import { pageMetadata } from "@/lib/metadata";
import { routes } from "@/lib/routes";

type Props = { params: Promise<{ path?: string[] }> };
const pathOf = async (params: Props["params"]) => `/${((await params).path ?? []).join("/")}`;

/** Every page is built ahead of time from lib/routes.ts. Any other address gives a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => routes.map((r) => ({ path: r.path.split("/").filter(Boolean) }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata(await pathOf(params));

export default async function Page({ params }: Props) {
  const path = await pathOf(params);
  const page = pages[path];
  if (!page) notFound();
  return (
    <>
      {path === "/" && <JsonLd data={{ "@type": "Organization", name: business.name, url: siteUrl, description: routes[0].description, parentOrganization: { "@type": "Organization", name: business.parent }, ...(business.phone && { telephone: business.phone }), ...(business.email && { email: business.email }), logo: new URL("/icon.svg", siteUrl).href, areaServed: { "@type": "Country", name: "Nigeria" } }} />}
      {page()}
    </>
  );
}
