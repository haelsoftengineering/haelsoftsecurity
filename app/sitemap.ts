import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { listedRoutes } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return listedRoutes.map((r) => ({ url: new URL(r.path, siteUrl).href }));
}
