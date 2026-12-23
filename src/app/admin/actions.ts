"use server";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { announcements, categories, db, lexicon, media, messages, pages, postImages, posts, postTags, sessions, settings, tags, users } from "@/db";
import { excerptOf, htmlToText, normalizeArabic, slugify, youtubeId } from "@/lib/arabic";
import { can, createSession, destroySession, requireUser, type SessionUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { allow, clientIp } from "@/lib/rate-limit";
import { cleanHtml } from "@/lib/sanitize";
import { removeFile } from "@/lib/storage";

export type State = { ok?: string; error?: string; fields?: Record<string, string> };
const refresh = () => revalidatePath("/", "layout");
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const id = z.coerce.number().int().positive();
const fail = (e: z.ZodError): State => ({ error: "راجع الحقول المعلّمة.", fields: Object.fromEntries(e.issues.map((i) => [i.path.join("."), i.message])) });
const isUnique = (e: unknown) => ((e as { cause?: { code?: string } }).cause?.code ?? (e as { code?: string }).code) === "23505";
/** رابط داخلي يبدأ بـ / أو رابط https كامل؛ يمنع javascript: وأشباهها */
const link = z.string().max(2000).refine((v) => v === "" || /^\/(?!\/)/.test(v) || (/^https?:\/\//.test(v) && URL.canParse(v)), "اكتب رابطاً كاملاً يبدأ بـ https://");
const slug = z.string().max(100).regex(/^[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*$/u, "حروف وأرقام تفصلها شرطات فقط");

/* ——— الدخول ——— */
let dummy: Promise<string> | undefined;
export async function login(_: State, f: FormData): Promise<State> {
  const email = str(f, "email").toLowerCase().slice(0, 200), password = String(f.get("password") ?? "").slice(0, 200);
  const okIp = await allow(`login-ip:${await clientIp()}`, 20, 900), okMail = await allow(`login:${email}`, 8, 900);
  if (!okIp || !okMail) return { error: "محاولات كثيرة. انتظر ربع ساعة ثم أعد المحاولة." };
  const [u] = await db.select().from(users).where(eq(users.email, email));
  // التحقق من بصمة وهمية عند غياب الحساب حتى لا يكشف زمن الرد وجوده
  const valid = await verifyPassword(password, u?.passwordHash ?? (await (dummy ??= hashPassword("x"))));
  if (!u || !valid || !u.active) return { error: "البريد أو كلمة المرور غير صحيحة." };
  await db.execute(sql`delete from rate_limits where key = ${`login:${email}`}`);
  await createSession(u.id);
  redirect("/admin");
}
export async function logout() { await destroySession(); redirect("/admin/login"); }

/* ——— المواد ——— */
const postSchema = z.object({
  title: z.string().min(3, "اكتب العنوان").max(400), slug: z.union([z.literal(""), slug]), categoryId: z.coerce.number().int().positive("اختر القسم"),
  author: z.string().max(200), excerpt: z.string().max(600, "الملخص أطول من 600 حرف"), body: z.string().max(1_500_000), coverUrl: link, videoUrl: link, audioUrl: link, documentUrl: link,
  publishedAt: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/, "اختر التاريخ والوقت"),
  tags: z.string().max(500), images: z.string().max(200_000).transform((s, ctx) => { try { return JSON.parse(s || "[]"); } catch { ctx.addIssue("بيانات الصور غير صالحة"); return z.NEVER; } }).pipe(z.array(z.object({ url: link, caption: z.string().max(300) })).max(200)),
});

async function editable(user: SessionUser, postId: number) {
  const [p] = await db.select().from(posts).where(eq(posts.id, postId));
  if (!p) return { error: "المادة غير موجودة، ربما حذفها مستخدم آخر." };
  if (!can(user, "editor") && (p.createdBy !== user.id || p.status === "published")) return { error: "يمكنك تعديل مسوداتك فقط." };
  return { post: p };
}

export async function savePost(_: State, f: FormData): Promise<State> {
  const user = await requireUser();
  const r = postSchema.safeParse(Object.fromEntries(["title", "slug", "categoryId", "author", "excerpt", "body", "coverUrl", "videoUrl", "audioUrl", "documentUrl", "publishedAt", "tags", "images"].map((k) => [k, str(f, k)])));
  if (!r.success) return fail(r.error);
  const v = r.data;
  if (v.videoUrl && !youtubeId(v.videoUrl)) return { error: "راجع الحقول المعلّمة.", fields: { videoUrl: "اكتب رابط فيديو يوتيوب" } };
  const postId = str(f, "id") ? id.parse(str(f, "id")) : null;
  const wantPublish = str(f, "intent") === "publish" || (str(f, "intent") === "save" && str(f, "status") === "published");
  if (wantPublish && !can(user, "editor")) return { error: "النشر من صلاحية المحررين. احفظ المادة مسودةً ليراجعها محرر." };
  if (postId) { const e = await editable(user, postId); if (e.error) return { error: e.error }; }
  const body = cleanHtml(v.body), tagNames = [...new Set(v.tags.split(/[،,]/).map((t) => t.trim()).filter((t) => slugify(t)))].slice(0, 12);
  const row = {
    title: v.title, categoryId: v.categoryId, author: v.author, body, excerpt: v.excerpt || excerptOf(body), coverUrl: v.coverUrl, videoUrl: v.videoUrl, audioUrl: v.audioUrl, documentUrl: v.documentUrl,
    status: wantPublish ? ("published" as const) : ("draft" as const), publishedAt: new Date(v.publishedAt + ":00Z"), updatedAt: new Date(),
    searchText: normalizeArabic(`${v.title} ${v.author} ${tagNames.join(" ")} ${htmlToText(body)}`),
  };
  let saved: number;
  try {
    saved = await db.transaction(async (tx) => {
      let pid = postId;
      if (pid) await tx.update(posts).set({ ...row, ...(v.slug ? { slug: v.slug } : {}) }).where(eq(posts.id, pid));
      else {
        const base = v.slug || slugify(v.title);
        const taken = v.slug ? 0 : await tx.$count(posts, and(eq(posts.categoryId, v.categoryId), eq(posts.slug, base)));
        [{ id: pid }] = await tx.insert(posts).values({ ...row, slug: taken ? `${base}-${Date.now().toString(36)}` : base, createdBy: user.id }).returning({ id: posts.id });
      }
      await tx.delete(postImages).where(eq(postImages.postId, pid!));
      if (v.images.length) await tx.insert(postImages).values(v.images.map((im, sort) => ({ ...im, sort, postId: pid! })));
      await tx.delete(postTags).where(eq(postTags.postId, pid!));
      if (tagNames.length) {
        const slugs = [...new Map(tagNames.map((name) => [slugify(name), name])).entries()].map(([slug, name]) => ({ slug, name }));
        await tx.insert(tags).values(slugs).onConflictDoNothing();
        const rows = await tx.select({ id: tags.id }).from(tags).where(inArray(tags.slug, slugs.map((s) => s.slug)));
        await tx.insert(postTags).values(rows.map((t) => ({ postId: pid!, tagId: t.id })));
      }
      return pid!;
    });
  } catch (e) {
    if (isUnique(e)) return { error: "راجع الحقول المعلّمة.", fields: { slug: "هذا الرابط مستعمل في القسم نفسه" } };
    throw e;
  }
  refresh();
  if (!postId) redirect(`/admin/posts/${saved}?saved=1`);
  return { ok: wantPublish ? "نُشرت المادة." : "حُفظت المسودة." };
}

export async function setPostStatus(f: FormData) {
  await requireUser("editor");
  const status = z.enum(["draft", "published"]).parse(str(f, "status"));
  await db.update(posts).set({ status, updatedAt: new Date() }).where(eq(posts.id, id.parse(str(f, "id"))));
  refresh();
}
export async function deletePost(_: State, f: FormData): Promise<State> {
  const user = await requireUser();
  const pid = id.parse(str(f, "id"));
  const e = await editable(user, pid);
  if (e.error) return { error: e.error };
  await db.delete(posts).where(eq(posts.id, pid));
  refresh();
  redirect("/admin/posts?deleted=1");
}

/* ——— التصنيفات والوسوم ——— */
const RESERVED = ["admin", "council", "activities", "writings", "language", "multimedia", "magazine", "lexicon", "tags", "search", "contact", "links", "announcements", "publishing-terms", "node", "sites", "uploads", "media", "brand"];
const categorySchema = z.object({
  name: z.string().min(2, "اكتب اسم القسم").max(100), slug: z.string().max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "حروف لاتينية صغيرة وأرقام وشرطات").refine((s) => !RESERVED.includes(s), "هذا الرابط محجوز لصفحة في الموقع"),
  description: z.string().max(400), section: z.enum(["activities", "writings", "language", "media", "library", "lexicon"]), kind: z.enum(["text", "video", "audio", "gallery", "document"]), sort: z.coerce.number().int().min(0).max(999),
});
/** أقسام لها صفحة مبنية على رابطها */
const FIXED = ["library", "letters", "photos", "videos", "articles", "treatments", "lectures", "seminars", "events", "africa", "news"];

export async function saveCategory(_: State, f: FormData): Promise<State> {
  await requireUser("editor");
  const r = categorySchema.safeParse(Object.fromEntries(["name", "slug", "description", "section", "kind", "sort"].map((k) => [k, str(f, k)])));
  if (!r.success) return fail(r.error);
  try {
    if (str(f, "id")) {
      const cid = id.parse(str(f, "id"));
      const [old] = await db.select().from(categories).where(eq(categories.id, cid));
      if (old && FIXED.includes(old.slug) && old.slug !== r.data.slug) return { error: "راجع الحقول المعلّمة.", fields: { slug: "رابط هذا القسم مستعمل في الصفحة الرئيسية ولا يُغيَّر" } };
      await db.update(categories).set(r.data).where(eq(categories.id, cid));
    } else await db.insert(categories).values(r.data);
  } catch (e) { if (isUnique(e)) return { error: "راجع الحقول المعلّمة.", fields: { slug: "الرابط مستعمل في قسم آخر" } }; throw e; }
  refresh();
  return { ok: "حُفظ القسم." };
}
export async function deleteCategory(_: State, f: FormData): Promise<State> {
  await requireUser("editor");
  const cid = id.parse(str(f, "id"));
  const [c] = await db.select().from(categories).where(eq(categories.id, cid));
  if (!c) return {};
  if (FIXED.includes(c.slug)) return { error: `«${c.name}» قسم أساسي تعتمد عليه الصفحة الرئيسية ولا يُحذف.` };
  const n = await db.$count(posts, eq(posts.categoryId, cid));
  if (n) return { error: `في قسم «${c.name}» ${n} من المواد. انقلها إلى قسم آخر قبل حذفه.` };
  await db.delete(categories).where(eq(categories.id, cid)); refresh();
  return { ok: "حُذف القسم." };
}
export async function saveTag(_: State, f: FormData): Promise<State> {
  await requireUser("editor");
  const name = str(f, "name").slice(0, 80);
  if (!slugify(name)) return { fields: { name: "اكتب اسم الوسم" } };
  try {
    if (str(f, "id")) await db.update(tags).set({ name }).where(eq(tags.id, id.parse(str(f, "id"))));
    else await db.insert(tags).values({ name, slug: slugify(name) });
  } catch (e) { if (isUnique(e)) return { fields: { name: "هذا الوسم موجود" } }; throw e; }
  refresh();
  return { ok: "حُفظ الوسم." };
}
export async function deleteTag(_: State, f: FormData): Promise<State> { await requireUser("editor"); await db.delete(tags).where(eq(tags.id, id.parse(str(f, "id")))); refresh(); return { ok: "حُذف الوسم." }; }

/* ——— الصفحات ——— */
export async function savePage(_: State, f: FormData): Promise<State> {
  await requireUser("editor");
  const title = str(f, "title");
  if (!title) return { fields: { title: "اكتب عنوان الصفحة" } };
  const body = cleanHtml(str(f, "body")), publish = f.get("published") === "on";
  if (publish && !htmlToText(body)) return { error: "لا يمكن نشر صفحة بلا نص." };
  await db.update(pages).set({ title: title.slice(0, 200), body, status: publish ? "published" : "draft", updatedAt: new Date() }).where(eq(pages.id, id.parse(str(f, "id"))));
  refresh();
  return { ok: "حُفظت الصفحة." };
}

/* ——— الإعلانات ——— */
const day = z.union([z.literal("").transform(() => null), z.string().regex(/^\d{4}-\d\d-\d\d$/, "تاريخ غير صحيح")]);
const annSchema = z.object({ title: z.string().min(3, "اكتب نص الإعلان").max(300), details: z.string().max(500), url: link, startsAt: day, endsAt: day, sort: z.coerce.number().int().min(0).max(999) })
  .refine((v) => !v.startsAt || !v.endsAt || v.endsAt >= v.startsAt, { path: ["endsAt"], message: "النهاية قبل البداية" });
export async function saveAnnouncement(_: State, f: FormData): Promise<State> {
  await requireUser("editor");
  const r = annSchema.safeParse(Object.fromEntries(["title", "details", "url", "startsAt", "endsAt", "sort"].map((k) => [k, str(f, k)])));
  if (!r.success) return fail(r.error);
  const row = { ...r.data, startsAt: r.data.startsAt ? new Date(r.data.startsAt + "T00:00:00Z") : null, endsAt: r.data.endsAt ? new Date(r.data.endsAt + "T23:59:00Z") : null, active: f.get("active") === "on" };
  if (str(f, "id")) await db.update(announcements).set(row).where(eq(announcements.id, id.parse(str(f, "id")))); else await db.insert(announcements).values(row);
  refresh();
  return { ok: "حُفظ الإعلان." };
}
export async function deleteAnnouncement(_: State, f: FormData): Promise<State> { await requireUser("editor"); await db.delete(announcements).where(eq(announcements.id, id.parse(str(f, "id")))); refresh(); return { ok: "حُذف الإعلان." }; }

/* ——— المعجم ——— */
const lexSchema = z.object({ headword: z.string().min(1, "اكتب المدخل").max(120), root: z.string().max(20), definition: z.string().min(3, "اكتب الشرح").max(5000), source: z.string().max(300), url: link });
export async function saveEntry(_: State, f: FormData): Promise<State> {
  await requireUser("editor");
  const r = lexSchema.safeParse(Object.fromEntries(["headword", "root", "definition", "source", "url"].map((k) => [k, str(f, k)])));
  if (!r.success) return fail(r.error);
  const row = { ...r.data, status: f.get("published") === "on" ? ("published" as const) : ("draft" as const), searchText: normalizeArabic(`${r.data.headword} ${r.data.root} ${r.data.definition}`) };
  if (str(f, "id")) await db.update(lexicon).set(row).where(eq(lexicon.id, id.parse(str(f, "id")))); else await db.insert(lexicon).values(row);
  refresh();
  return { ok: "حُفظ المدخل." };
}
export async function deleteEntry(_: State, f: FormData): Promise<State> { await requireUser("editor"); await db.delete(lexicon).where(eq(lexicon.id, id.parse(str(f, "id")))); refresh(); return { ok: "حُذف المدخل." }; }

/* ——— الوسائط ——— */
export async function deleteMedia(_: State, f: FormData): Promise<State> {
  await requireUser("editor");
  const [m] = await db.select().from(media).where(eq(media.id, id.parse(str(f, "id"))));
  if (!m) return {};
  const [{ n }] = await db.execute<{ n: number }>(sql`select ((select count(*) from posts where cover_url = ${m.url} or audio_url = ${m.url} or document_url = ${m.url} or strpos(body, ${m.url}) > 0)
    + (select count(*) from post_images where url = ${m.url}) + (select count(*) from pages where strpos(body, ${m.url}) > 0))::int as n`);
  if (n) return { error: "الملف مستعمل في مادة أو صفحة. أزله منها أولاً." };
  await db.delete(media).where(eq(media.id, m.id));
  await removeFile(m.url);
  revalidatePath("/admin/media");
  return { ok: "حُذف الملف." };
}

/* ——— الرسائل ——— */
export async function toggleMessage(f: FormData) { await requireUser("editor"); await db.update(messages).set({ read: sql`not ${messages.read}` }).where(eq(messages.id, id.parse(str(f, "id")))); revalidatePath("/admin", "layout"); }
export async function deleteMessage(_: State, f: FormData): Promise<State> { await requireUser("editor"); await db.delete(messages).where(eq(messages.id, id.parse(str(f, "id")))); revalidatePath("/admin", "layout"); return { ok: "حُذفت الرسالة." }; }

/* ——— المستخدمون ——— */
const pw = z.string().min(10, "عشرة أحرف على الأقل").max(200);
const userSchema = z.object({ name: z.string().min(2, "اكتب الاسم").max(120), email: z.string().max(200).toLowerCase().pipe(z.email("بريد غير صحيح")), role: z.enum(["admin", "editor", "author"]) });
export async function saveUser(_: State, f: FormData): Promise<State> {
  const me = await requireUser("admin");
  const r = userSchema.safeParse({ name: str(f, "name"), email: str(f, "email"), role: str(f, "role") });
  if (!r.success) return fail(r.error);
  const password = String(f.get("password") ?? ""), uid = str(f, "id") ? id.parse(str(f, "id")) : null, active = f.get("active") === "on";
  if (!uid || password) { const p = pw.safeParse(password); if (!p.success) return { error: "راجع الحقول المعلّمة.", fields: { password: p.error.issues[0].message } }; }
  if (uid === me.id && (r.data.role !== "admin" || !active)) return { error: "لا يمكنك نزع صلاحية الإدارة عن حسابك أو تعطيله." };
  const hash = password ? { passwordHash: await hashPassword(password) } : {};
  try {
    if (uid) {
      await db.update(users).set({ ...r.data, active, ...hash }).where(eq(users.id, uid));
      if (!active || password) await db.delete(sessions).where(eq(sessions.userId, uid));
      if (uid === me.id && password) await createSession(me.id);
    } else await db.insert(users).values({ ...r.data, active, passwordHash: hash.passwordHash! });
  } catch (e) { if (isUnique(e)) return { error: "راجع الحقول المعلّمة.", fields: { email: "البريد مسجل لمستخدم آخر" } }; throw e; }
  revalidatePath("/admin/users");
  return { ok: "حُفظ الحساب." };
}
export async function deleteUser(_: State, f: FormData): Promise<State> {
  const me = await requireUser("admin");
  await db.delete(users).where(and(eq(users.id, id.parse(str(f, "id"))), ne(users.id, me.id)));
  revalidatePath("/admin/users");
  return { ok: "حُذف الحساب." };
}
export async function changePassword(_: State, f: FormData): Promise<State> {
  const me = await requireUser();
  if (!(await allow(`pw:${me.id}`, 8, 900))) return { error: "محاولات كثيرة. انتظر ربع ساعة." };
  const next = pw.safeParse(String(f.get("next") ?? ""));
  if (!next.success) return { fields: { next: next.error.issues[0].message } };
  const [u] = await db.select().from(users).where(eq(users.id, me.id));
  if (!(await verifyPassword(String(f.get("current") ?? ""), u.passwordHash))) return { fields: { current: "كلمة المرور الحالية غير صحيحة" } };
  await db.update(users).set({ passwordHash: await hashPassword(next.data) }).where(eq(users.id, me.id));
  await db.delete(sessions).where(eq(sessions.userId, me.id));
  await createSession(me.id);
  return { ok: "تغيّرت كلمة المرور، وأُغلقت الجلسات الأخرى." };
}

/* ——— بيانات الموقع ——— */
const need = (max: number) => z.string().min(1, "هذا الحقل مطلوب").max(max);
const settingsSchema = z.object({
  siteName: need(120), shortName: z.string().max(40), tagline: need(200), intro: need(1500), mission: need(600), vision: need(600), address: need(200), postbox: z.string().max(60),
  phones: z.string().max(200).regex(/^[\d\s+/-]*$/, "أرقام تفصلها علامة /"), emails: z.string().max(300).refine((v) => v.split("/").every((e) => !e.trim() || z.email().safeParse(e.trim()).success), "بريد غير صحيح"), facebook: link, youtube: link,
});
export async function saveSettings(_: State, f: FormData): Promise<State> {
  await requireUser("admin");
  const r = settingsSchema.safeParse(Object.fromEntries(Object.keys(settingsSchema.shape).map((k) => [k, str(f, k)])));
  if (!r.success) return fail(r.error);
  await db.insert(settings).values(Object.entries(r.data).map(([key, value]) => ({ key, value }))).onConflictDoUpdate({ target: settings.key, set: { value: sql`excluded.value` } });
  refresh();
  return { ok: "حُفظت بيانات الموقع." };
}
