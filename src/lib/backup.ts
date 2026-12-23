import * as s from "@/db";

/** حسابات المستخدمين تُستثنى من النسخة المنزّلة عبر المتصفح لأنها تحوي بصمات كلمات المرور */
export async function dumpAll({ includeUsers = false } = {}) {
  const { db } = s;
  const tables = {
    categories: s.categories, posts: s.posts, postImages: s.postImages, tags: s.tags, postTags: s.postTags, pages: s.pages,
    announcements: s.announcements, lexicon: s.lexicon, media: s.media, messages: s.messages, settings: s.settings,
    ...(includeUsers ? { users: s.users } : {}),
  };
  const out: Record<string, unknown> = { createdAt: new Date().toISOString() };
  for (const [k, t] of Object.entries(tables)) out[k] = await db.select().from(t);
  return out;
}
