import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { routes } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({ url: new URL(r.path, siteUrl).href }));
}
