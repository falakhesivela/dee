import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/site";

// Lists the home page, the privacy notice and the owner's extra pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { pages } = await getContent();
  return [
    { url: `${siteUrl}/` },
    ...pages.map((p) => ({ url: `${siteUrl}/${p.slug}` })),
    { url: `${siteUrl}/privacy` },
  ];
}
