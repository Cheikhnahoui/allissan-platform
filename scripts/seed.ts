/**
 * المرحلة 3 من النقل: يحمّل content/legacy.json إلى قاعدة البيانات.
 * آمن للتكرار: المواد الموجودة لا تُمس، فلا تضيع تعديلات لوحة التحكم. وللكتابة فوقها: npm run db:seed -- --overwrite
 */
import "./env";
import { existsSync, readFileSync, statSync } from "node:fs";
import { eq, sql } from "drizzle-orm";
import { excerptOf, htmlToText, normalizeArabic, slugify } from "../src/lib/arabic";
import { ANNOUNCEMENTS, CATEGORIES, LEXICON, MISSION_PAGE, SETTINGS } from "./seed-data";
const { db, closeDb, ...t } = await import("../src/db");

const overwrite = process.argv.includes("--overwrite");
type LegacyPost = {
  legacyId: number; category: string; title: string; author: string; publishedAt: string; status: "draft" | "published"; body: string; cover: string;
  images: string[]; videoUrl: string; audioUrl: string; documentUrl: string; tags: string[];
};
const data = JSON.parse(readFileSync("content/legacy.json", "utf8")) as { pages: Record<string, { title: string; body: string }>; posts: LegacyPost[] };
const available = (url: string) => (!url.startsWith("/media/") || existsSync("public" + url) ? url : "");

await db.insert(t.categories).values(CATEGORIES.map((c, sort) => ({ ...c, sort }))).onConflictDoNothing();
const catId = new Map((await db.select().from(t.categories)).map((c) => [c.slug, c.id]));

const tagNames = [...new Set(data.posts.flatMap((p) => p.tags))];
await db.insert(t.tags).values(tagNames.map((name) => ({ name, slug: slugify(name) }))).onConflictDoNothing();
const tagId = new Map((await db.select().from(t.tags)).map((x) => [x.name, x.id]));

let added = 0, updated = 0, kept = 0;
await db.transaction(async (tx) => {
  const existing = new Map((await tx.select({ id: t.posts.id, legacyId: t.posts.legacyId }).from(t.posts)).map((p) => [p.legacyId, p.id]));
  for (const p of data.posts) {
    let id = existing.get(p.legacyId);
    if (id && !overwrite) { kept++; continue; }
    // الصور غير المتاحة في المصدر تُحذف من النص كي لا تظهر مكسورة
    const body = p.body.replace(/<img src="([^"]+)"[^>]*>/g, (all, src: string) => (available(src) ? all : ""));
    const row = {
      legacyId: p.legacyId, categoryId: catId.get(p.category)!, slug: String(p.legacyId), title: p.title, author: p.author, body, excerpt: excerptOf(body.replace(/^\s*<(p|h\d)>\s*(<strong>)?\s*(بقلم|بقيم|الدكتور|د\.|أ\.|الأستاذ)[^<]{0,90}(<\/strong>)?\s*<\/\1>/, "")),
      coverUrl: available(p.cover), videoUrl: p.videoUrl, audioUrl: p.audioUrl, documentUrl: p.documentUrl, status: p.status, publishedAt: new Date(p.publishedAt),
      searchText: normalizeArabic(`${p.title} ${p.author} ${p.tags.join(" ")} ${htmlToText(body)}`),
    };
    if (id) {
      await tx.update(t.posts).set(row).where(eq(t.posts.id, id)); updated++;
      await tx.delete(t.postImages).where(eq(t.postImages.postId, id));
      await tx.delete(t.postTags).where(eq(t.postTags.postId, id));
    } else {
      [{ id }] = await tx.insert(t.posts).values(row).returning({ id: t.posts.id }); added++;
    }
    const imgs = p.images.filter(available);
    if (imgs.length) await tx.insert(t.postImages).values(imgs.map((url, sort) => ({ postId: id!, url, sort })));
    if (p.tags.length) await tx.insert(t.postTags).values(p.tags.map((n) => ({ postId: id!, tagId: tagId.get(n)! })));
  }
  const pageRows = Object.entries(data.pages).map(([slug, p]) => ({ slug, ...p, status: p.body ? ("published" as const) : ("draft" as const) }))
    .filter((p) => p.slug !== "mission").concat({ slug: "mission", ...MISSION_PAGE, status: "published" });
  await tx.insert(t.pages).values(pageRows).onConflictDoNothing();
  await tx.insert(t.settings).values(Object.entries(SETTINGS).map(([key, value]) => ({ key, value }))).onConflictDoNothing();
  if (!(await tx.$count(t.announcements))) await tx.insert(t.announcements).values(ANNOUNCEMENTS);
  if (!(await tx.$count(t.lexicon))) await tx.insert(t.lexicon).values(LEXICON.map((l) => ({ ...l, searchText: normalizeArabic(`${l.headword} ${l.root} ${l.definition}`) })));
});
const files = JSON.parse(readFileSync("content/media-sources.json", "utf8")) as Record<string, string>;
const mediaRows = Object.entries(files).filter(([, f]) => existsSync(`public/media/legacy/${f}`)).map(([src, f]) => ({
  url: `/media/legacy/${f}`, filename: src.split("/").pop()!, mime: f.endsWith(".webp") ? "image/webp" : f.endsWith(".pdf") ? "application/pdf" : "application/octet-stream",
  size: statSync(`public/media/legacy/${f}`).size,
}));
await db.insert(t.media).values(mediaRows).onConflictDoNothing();

const [c] = await db.execute<{ n: number; pub: number }>(sql`select count(*)::int n, count(*) filter (where status='published')::int pub from posts`);
console.log({ added, updated, kept, total: c.n, published: c.pub, media: mediaRows.length });
await closeDb();
