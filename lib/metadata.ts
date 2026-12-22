import type { Metadata } from "next";
import { routeFor } from "./routes";

export function pageMetadata(path: string): Metadata {
  const route = routeFor(path);
  if (!route) return {};
  const title = path === "/" ? route.title : `${route.title} | Haelsoft Security`;
  return { ...(route.draft && { robots: { index: false, follow: true } }), title, description: route.description, alternates: { canonical: path }, openGraph: { title, description: route.description, url: path, siteName: "Haelsoft Security", locale: "en_NG", type: "website", images: [{ url: "/images/social.jpg", width: 1200, height: 630, alt: "Model of a site at night with camera coverage in red" }] } };
}
