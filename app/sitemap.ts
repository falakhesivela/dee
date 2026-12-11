import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Add an entry here for every new page (e.g. one per service).
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/` }, { url: `${siteUrl}/privacy` }];
}
