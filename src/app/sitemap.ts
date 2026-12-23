import type { MetadataRoute } from "next";
import { COUNCIL_PAGES, SECTIONS, SITE_URL } from "@/lib/constants";
import { allLiveForSitemap, getCategories, listTags, postHref } from "@/lib/queries";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [items, cats, tags] = await Promise.all([allLiveForSitemap(), getCategories(), listTags()]);
  const fixed = ["", "/council", "/contact", "/links", "/magazine", "/lexicon", "/tags", ...COUNCIL_PAGES.map((p) => `/council/${p.slug}`), ...Object.values(SECTIONS).map((s) => s.path), ...cats.map((c) => `/${c.slug}`), ...tags.map((t) => `/tags/${encodeURIComponent(t.slug)}`)];
  return [...fixed.map((u) => ({ url: SITE_URL + u })), ...items.map((p) => ({ url: SITE_URL + postHref(p), lastModified: p.updatedAt }))];
}
