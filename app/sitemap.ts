import type { MetadataRoute } from "next";
import { getPosts, getWork } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, work] = await Promise.all([getPosts(), getWork()]);
  const now = new Date();
  return [
    { url: site.url, lastModified: now, priority: 1 },
    { url: `${site.url}/work`, lastModified: now },
    { url: `${site.url}/blog`, lastModified: now },
    { url: `${site.url}/contact`, lastModified: now },
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: new Date(p.publishedAt) })),
    ...work.map((w) => ({ url: `${site.url}/work/${w.slug}`, lastModified: now })),
  ];
}
