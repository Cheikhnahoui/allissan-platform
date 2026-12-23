import { and, eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { categories, db, posts } from "@/db";
import { ALIASES, PAGE_IDS } from "../../../../scripts/legacy-rules";

const PAGES: Record<string, string> = { contact: "/contact", links: "/links", council: "/council", "publishing-terms": "/publishing-terms" };
const EXTRA: Record<number, string> = { 1182: "/council/about", 1183: "/search", 1190: "/council/texts", 1191: "/council/texts", 1192: "/council/texts", 1195: "/lexicon", 1198: "/photos" };

/** روابط الموقع القديم /node/123 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const n = Number((await params).id);
  if (!Number.isInteger(n) || n < 1 || n > 1e6) return NextResponse.redirect(new URL("/404", req.url), 302);
  const page = PAGE_IDS[n];
  let to = EXTRA[n] ?? (page ? PAGES[page] ?? `/council/${page}` : undefined);
  if (!to) {
    const [p] = await db.select({ slug: posts.slug, category: categories.slug }).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).where(and(eq(posts.legacyId, ALIASES[n] ?? n), eq(posts.status, "published")));
    if (p) to = `/${p.category}/${encodeURIComponent(p.slug)}`;
  }
  return to ? NextResponse.redirect(new URL(to, req.url), 301) : NextResponse.redirect(new URL(`/search`, req.url), 302);
}
