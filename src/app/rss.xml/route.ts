import { SITE_URL } from "@/lib/constants";
import { listPosts, postHref } from "@/lib/queries";
export const revalidate = 3600;
const x = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
export async function GET() {
  const items = await listPosts({ limit: 30 });
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>مجلس اللسان العربي بموريتانيا</title><link>${SITE_URL}</link><description>أحدث ما نشره المجلس</description><language>ar</language>${items.map((p) => `<item><title>${x(p.title)}</title><link>${SITE_URL}${postHref(p)}</link><guid>${SITE_URL}${postHref(p)}</guid><pubDate>${p.publishedAt.toUTCString()}</pubDate><category>${x(p.categoryName)}</category>${p.author ? `<dc:creator>${x(p.author)}</dc:creator>` : ""}<description>${x(p.excerpt)}</description></item>`).join("")}</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
