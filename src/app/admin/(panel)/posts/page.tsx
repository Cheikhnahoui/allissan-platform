import { and, count, desc, eq, like, sql } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/form";
import { Notice, Status, Title } from "@/components/admin/ui";
import { one, pageNo, qs, type Search } from "@/components/site/listing";
import { Pagination } from "@/components/site/ui";
import { categories, db, posts, users } from "@/db";
import { countItems, formatDate, normalizeArabic } from "@/lib/arabic";
import { can, requireUser } from "@/lib/auth";
import { escapeLike, getCategories } from "@/lib/queries";
import { deletePost, setPostStatus } from "../../actions";
export const metadata: Metadata = { title: "المواد" };
const SIZE = 25;

export default async function Page({ searchParams }: { searchParams: Search }) {
  const user = await requireUser(), sp = await searchParams, editor = can(user, "editor");
  const q = one(sp.q).slice(0, 100), category = Number(one(sp.category)) || 0, status = one(sp.status), page = pageNo(sp.page);
  const words = normalizeArabic(q).split(" ").filter(Boolean).slice(0, 6);
  const where = and(category ? eq(posts.categoryId, category) : undefined, status === "draft" || status === "published" ? eq(posts.status, status) : undefined, ...words.map((w) => like(posts.searchText, `%${escapeLike(w)}%`)));
  const [cats, rows, [{ n }]] = await Promise.all([
    getCategories(),
    db.select({ id: posts.id, title: posts.title, author: posts.author, status: posts.status, publishedAt: posts.publishedAt, category: categories.name, by: users.name, createdBy: posts.createdBy }).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).leftJoin(users, eq(users.id, posts.createdBy))
      .where(where).orderBy(...(words.length ? [sql`(strpos(${posts.searchText}, ${words[0]}) between 1 and 120) desc`] : []), desc(posts.publishedAt), desc(posts.id)).limit(SIZE).offset((page - 1) * SIZE),
    db.select({ n: count() }).from(posts).where(where),
  ]);
  return (
    <>
      <Title actions={<Link href="/admin/posts/new" className="btn">مادة جديدة</Link>}>المواد</Title>
      {one(sp.deleted) && <Notice>حُذفت المادة.</Notice>}
      <form role="search" className="mb-6 flex flex-wrap items-end gap-3">
        <label className="min-w-52 grow"><span className="mb-1 block text-sm font-semibold">بحث</span><input type="search" name="q" defaultValue={q} className="field" /></label>
        <label><span className="mb-1 block text-sm font-semibold">القسم</span><select name="category" defaultValue={category || ""} className="field"><option value="">الكل</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label><span className="mb-1 block text-sm font-semibold">الحالة</span><select name="status" defaultValue={status} className="field min-w-28"><option value="">الكل</option><option value="published">منشورة</option><option value="draft">مسودة</option></select></label>
        <button className="btn">تصفية</button>
      </form>
      <p className="mb-2 text-soft">{countItems(n)}</p>
      <div className="overflow-x-auto"><table className="w-full min-w-[46rem] text-start">
        <thead className="border-b-2 border-line text-sm"><tr>{["العنوان", "القسم", "التاريخ", "الحالة", "إجراءات"].map((h) => <th key={h} scope="col" className="p-2 text-start">{h}</th>)}</tr></thead>
        <tbody>{rows.map((p) => {
          const mine = editor || (p.createdBy === user.id && p.status === "draft");
          return (
            <tr key={p.id} className="border-b border-line hover:bg-mist">
              <td className="max-w-md p-2">{mine ? <Link href={`/admin/posts/${p.id}`} className="font-semibold hover:text-leaf hover:underline">{p.title}</Link> : <span>{p.title}</span>}{(p.author || p.by) && <span className="block text-sm text-soft">{p.author || `أضافها ${p.by}`}</span>}</td>
              <td className="p-2">{p.category}</td><td className="p-2 whitespace-nowrap">{formatDate(p.publishedAt)}</td><td className="p-2"><Status status={p.status} date={p.publishedAt} /></td>
              <td className="p-2 whitespace-nowrap"><div className="flex">
                {editor && <form action={setPostStatus}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value={p.status === "draft" ? "published" : "draft"} /><button className="min-h-11 px-2 font-semibold text-leaf hover:underline">{p.status === "draft" ? "نشر" : "إلغاء النشر"}</button></form>}
                {mine && <DeleteButton action={deletePost} id={p.id} what={p.title} />}
              </div></td>
            </tr>);
        })}</tbody>
      </table></div>
      {rows.length === 0 && <p className="py-10 text-center text-soft">لا مواد بهذه الاختيارات.</p>}
      <Pagination page={page} total={n} size={SIZE} href={(x) => qs("/admin/posts", { q, category: category || undefined, status, page: x })} />
    </>
  );
}
