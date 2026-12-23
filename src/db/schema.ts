import { sql } from "drizzle-orm";
import {
  boolean, index, integer, jsonb, pgEnum, pgTable, primaryKey, serial, text, timestamp, uniqueIndex,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["admin", "editor", "author"]);
export const statusEnum = pgEnum("status", ["draft", "published"]);
export const kindEnum = pgEnum("category_kind", ["text", "video", "audio", "gallery", "document"]);
export const sectionEnum = pgEnum("section", ["activities", "writings", "language", "media", "library", "lexicon"]);

const now = () => timestamp({ withTimezone: true }).notNull().defaultNow();

/** enableRLS بلا سياسات: يغلق الجداول أمام واجهة Supabase العامة، ولا يؤثر في التطبيق لأنه يتصل بمالك الجداول */
export const users = pgTable("users", {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  role: roleEnum().notNull().default("author"),
  active: boolean().notNull().default(true),
  createdAt: now(),
}).enableRLS();

export const sessions = pgTable("sessions", {
  tokenHash: text().primaryKey(),
  userId: integer().notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
}).enableRLS();

/** عدّاد عام للحد من المحاولات (الدخول، نموذج الاتصال) يعمل عبر النسخ المتعددة على Vercel */
export const rateLimits = pgTable("rate_limits", {
  key: text().primaryKey(),
  count: integer().notNull().default(0),
  resetAt: timestamp({ withTimezone: true }).notNull(),
}).enableRLS();

export const categories = pgTable("categories", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  description: text().notNull().default(""),
  section: sectionEnum().notNull(),
  kind: kindEnum().notNull().default("text"),
  sort: integer().notNull().default(0),
}).enableRLS();

export const posts = pgTable("posts", {
  id: serial().primaryKey(),
  /** رقم الصفحة في الموقع القديم (/node/123) لإعادة التوجيه */
  legacyId: integer().unique(),
  categoryId: integer().notNull().references(() => categories.id, { onDelete: "restrict" }),
  slug: text().notNull(),
  title: text().notNull(),
  author: text().notNull().default(""),
  excerpt: text().notNull().default(""),
  body: text().notNull().default(""),
  coverUrl: text().notNull().default(""),
  videoUrl: text().notNull().default(""),
  audioUrl: text().notNull().default(""),
  documentUrl: text().notNull().default(""),
  status: statusEnum().notNull().default("draft"),
  featured: boolean().notNull().default(false),
  publishedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  /** نص مُطبَّع (بلا تشكيل، بهمزات موحّدة) للبحث */
  searchText: text().notNull().default(""),
  createdBy: integer().references(() => users.id, { onDelete: "set null" }),
  createdAt: now(),
  updatedAt: now(),
}, (t) => [
  uniqueIndex("posts_category_slug").on(t.categoryId, t.slug),
  index("posts_listing").on(t.categoryId, t.status, t.publishedAt.desc()),
  index("posts_recent").on(t.publishedAt.desc()).where(sql`${t.status} = 'published'`),
]).enableRLS();

export const postImages = pgTable("post_images", {
  id: serial().primaryKey(),
  postId: integer().notNull().references(() => posts.id, { onDelete: "cascade" }),
  url: text().notNull(),
  caption: text().notNull().default(""),
  sort: integer().notNull().default(0),
}, (t) => [index("post_images_post").on(t.postId, t.sort)]).enableRLS();

export const tags = pgTable("tags", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
}).enableRLS();

export const postTags = pgTable("post_tags", {
  postId: integer().notNull().references(() => posts.id, { onDelete: "cascade" }),
  tagId: integer().notNull().references(() => tags.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.postId, t.tagId] }), index("post_tags_tag").on(t.tagId)]).enableRLS();

export const pages = pgTable("pages", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  title: text().notNull(),
  body: text().notNull().default(""),
  status: statusEnum().notNull().default("published"),
  updatedAt: now(),
}).enableRLS();

export const announcements = pgTable("announcements", {
  id: serial().primaryKey(),
  title: text().notNull(),
  details: text().notNull().default(""),
  url: text().notNull().default(""),
  startsAt: timestamp({ withTimezone: true }),
  endsAt: timestamp({ withTimezone: true }),
  active: boolean().notNull().default(true),
  sort: integer().notNull().default(0),
}).enableRLS();

export const lexicon = pgTable("lexicon", {
  id: serial().primaryKey(),
  headword: text().notNull(),
  root: text().notNull().default(""),
  definition: text().notNull(),
  source: text().notNull().default(""),
  url: text().notNull().default(""),
  status: statusEnum().notNull().default("published"),
  searchText: text().notNull().default(""),
}).enableRLS();

export const media = pgTable("media", {
  id: serial().primaryKey(),
  url: text().notNull().unique(),
  filename: text().notNull(),
  mime: text().notNull(),
  size: integer().notNull().default(0),
  width: integer(),
  height: integer(),
  createdAt: now(),
}).enableRLS();

export const messages = pgTable("messages", {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  subject: text().notNull().default(""),
  body: text().notNull(),
  read: boolean().notNull().default(false),
  createdAt: now(),
}).enableRLS();

export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
}).enableRLS();
