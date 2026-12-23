import "server-only";
import { and, asc, count, desc, eq, gte, inArray, isNull, like, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { cache } from "react";
import { announcements, categories, db, lexicon, pages, postImages, posts, postTags, settings, tags } from "@/db";
import { normalizeArabic } from "./arabic";
import { PAGE_SIZE, type SectionKey } from "./constants";

export type Category = typeof categories.$inferSelect;
export type SiteSettings = typeof import("../../scripts/seed-data").SETTINGS;

export const getSettings = cache(async () => {
  const rows = await db.select().from(settings);
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as SiteSettings;
});
export const getCategories = cache(() => db.select().from(categories).orderBy(asc(categories.sort), asc(categories.id)));
export const getCategory = cache(async (slug: string) => (await getCategories()).find((c) => c.slug === slug));
export const getPage = cache(async (slug: string) => (await db.select().from(pages).where(and(eq(pages.slug, slug), eq(pages.status, "published"))))[0]);

const card = {
  id: posts.id, slug: posts.slug, title: posts.title, author: posts.author, excerpt: posts.excerpt, coverUrl: posts.coverUrl, videoUrl: posts.videoUrl,
  audioUrl: posts.audioUrl, documentUrl: posts.documentUrl, publishedAt: posts.publishedAt, category: categories.slug, categoryName: categories.name, kind: categories.kind, section: categories.section,
};
export type PostCard = {
  id: number; slug: string; title: string; author: string; excerpt: string; coverUrl: string; videoUrl: string; audioUrl: string; documentUrl: string;
  publishedAt: Date; category: string; categoryName: string; kind: Category["kind"]; section: Category["section"];
};
export const postHref = (p: { category: string; slug: string }) => `/${p.category}/${encodeURIComponent(p.slug)}`;

/** المنشور فعلاً: حالته «منشور» وتاريخه غير مستقبلي (يسمح بجدولة النشر) */
const live = () => and(eq(posts.status, "published"), lte(posts.publishedAt, new Date()));
export const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

type Filter = { category?: string; section?: SectionKey; tag?: string; q?: string; exclude?: number; kinds?: Category["kind"][]; year?: number };
function where(f: Filter): SQL | undefined {
  const c: (SQL | undefined)[] = [live()];
  if (f.category) c.push(eq(categories.slug, f.category));
  if (f.section) c.push(eq(categories.section, f.section));
  if (f.kinds) c.push(inArray(categories.kind, f.kinds));
  if (f.exclude) c.push(ne(posts.id, f.exclude));
  if (f.year) c.push(sql`extract(year from ${posts.publishedAt}) = ${f.year}`);
  if (f.tag) c.push(inArray(posts.id, db.select({ id: postTags.postId }).from(postTags).innerJoin(tags, eq(tags.id, postTags.tagId)).where(eq(tags.slug, f.tag))));
  for (const w of terms(f.q)) c.push(like(posts.searchText, `%${escapeLike(w)}%`));
  return and(...c);
}
const terms = (q?: string) => (q ? normalizeArabic(q).split(" ").filter(Boolean).slice(0, 8) : []);

export async function listPosts(f: Filter & { limit?: number; page?: number }): Promise<PostCard[]> {
  const limit = f.limit ?? PAGE_SIZE;
  const words = terms(f.q);
  // ورود الكلمات في العنوان (وهو أول النص المفهرس) يقدّم النتيجة
  const rank = words.length ? sql`(${sql.join(words.map((w) => sql`(strpos(${posts.searchText}, ${w}) between 1 and 120)::int`), sql` + `)}) desc` : undefined;
  return db.select(card).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).where(where(f))
    .orderBy(...(rank ? [rank] : []), desc(posts.publishedAt), desc(posts.id)).limit(limit).offset(((f.page ?? 1) - 1) * limit);
}
export async function countPosts(f: Filter): Promise<number> {
  const [r] = await db.select({ n: count() }).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).where(where(f));
  return r.n;
}

export const getPost = cache(async (category: string, slug: string) => {
  const [p] = await db.select({ ...card, body: posts.body, updatedAt: posts.updatedAt, legacyId: posts.legacyId }).from(posts)
    .innerJoin(categories, eq(categories.id, posts.categoryId)).where(and(live(), eq(categories.slug, category), eq(posts.slug, slug)));
  if (!p) return null;
  const [images, postTagRows] = await Promise.all([
    db.select().from(postImages).where(eq(postImages.postId, p.id)).orderBy(asc(postImages.sort)),
    db.select({ slug: tags.slug, name: tags.name }).from(postTags).innerJoin(tags, eq(tags.id, postTags.tagId)).where(eq(postTags.postId, p.id)),
  ]);
  return { ...p, images, tags: postTagRows };
});

export async function relatedPosts(id: number, category: string, limit = 3): Promise<PostCard[]> {
  const shared = db.select({ postId: postTags.postId, n: count().as("n") }).from(postTags)
    .where(and(ne(postTags.postId, id), inArray(postTags.tagId, db.select({ t: postTags.tagId }).from(postTags).where(eq(postTags.postId, id))))).groupBy(postTags.postId).as("shared");
  const rows = await db.select(card).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).innerJoin(shared, eq(shared.postId, posts.id))
    .where(live()).orderBy(desc(shared.n), sql`(${categories.slug} = ${category}) desc`, desc(posts.publishedAt)).limit(limit);
  if (rows.length === limit) return rows;
  const more = await listPosts({ category, exclude: id, limit: limit * 2 });
  return [...rows, ...more.filter((m) => !rows.some((r) => r.id === m.id))].slice(0, limit);
}

export async function neighbours(category: string, publishedAt: Date, id: number) {
  const q = (cmp: SQL, dir: SQL) => db.select({ slug: posts.slug, title: posts.title, category: categories.slug }).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId))
    .where(and(live(), eq(categories.slug, category), cmp)).orderBy(dir).limit(1);
  const at = publishedAt.toISOString();
  const [[newer], [older]] = await Promise.all([
    q(sql`(${posts.publishedAt}, ${posts.id}) > (${at}::timestamptz, ${id})`, sql`${posts.publishedAt} asc, ${posts.id} asc`),
    q(sql`(${posts.publishedAt}, ${posts.id}) < (${at}::timestamptz, ${id})`, sql`${posts.publishedAt} desc, ${posts.id} desc`),
  ]);
  return { newer, older };
}

export const categoryCounts = cache(async () => {
  const rows = await db.select({ slug: categories.slug, n: count(posts.id) }).from(categories).leftJoin(posts, and(eq(posts.categoryId, categories.id), live())).groupBy(categories.slug);
  return new Map(rows.map((r) => [r.slug, r.n]));
});

export async function listTags(category?: string) {
  return db.select({ slug: tags.slug, name: tags.name, n: count() }).from(tags).innerJoin(postTags, eq(postTags.tagId, tags.id)).innerJoin(posts, eq(posts.id, postTags.postId))
    .innerJoin(categories, eq(categories.id, posts.categoryId)).where(and(live(), category ? eq(categories.slug, category) : undefined)).groupBy(tags.id).orderBy(desc(count()), asc(tags.name));
}
export const getTag = cache(async (slug: string) => (await db.select().from(tags).where(eq(tags.slug, slug)))[0]);

export async function listYears(category: string): Promise<number[]> {
  const y = sql<number>`extract(year from ${posts.publishedAt})::int`;
  const rows = await db.selectDistinct({ y }).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).where(and(live(), eq(categories.slug, category))).orderBy(desc(y));
  return rows.map((r) => r.y);
}

export async function photoAlbums(limit = 50) {
  const rows = await listPosts({ category: "photos", limit });
  const imgs = rows.length ? await db.select().from(postImages).where(inArray(postImages.postId, rows.map((r) => r.id))).orderBy(asc(postImages.sort)) : [];
  return rows.map((r) => ({ ...r, images: imgs.filter((i) => i.postId === r.id) }));
}

export async function activeAnnouncements() {
  const now = new Date();
  return db.select().from(announcements).where(and(eq(announcements.active, true), or(isNull(announcements.endsAt), gte(announcements.endsAt, new Date(now.getTime() - 60 * 864e5)))))
    .orderBy(asc(announcements.sort), desc(announcements.id)).limit(6);
}

export async function searchLexicon(q?: string) {
  const words = terms(q);
  return db.select().from(lexicon).where(and(eq(lexicon.status, "published"), ...words.map((w) => like(lexicon.searchText, `%${escapeLike(w)}%`)))).orderBy(asc(lexicon.root), asc(lexicon.headword)).limit(200);
}

export async function allLiveForSitemap() {
  return db.select({ slug: posts.slug, category: categories.slug, updatedAt: posts.updatedAt, publishedAt: posts.publishedAt }).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).where(live());
}
