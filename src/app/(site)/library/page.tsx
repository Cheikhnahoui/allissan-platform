import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHead, Pagination } from "@/components/site/ui";
import { one, pageNo, qs, type Search } from "@/components/site/listing";
import { countItems, formatDate, stripMarks } from "@/lib/arabic";
import { countPosts, listPosts, listTags, postHref } from "@/lib/queries";

export const metadata: Metadata = { title: "المكتبة", description: "كتب ومجلات ومعاجم مصطلحات للقراءة والتنزيل", alternates: { canonical: "/library" } };

export default async function Page({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 100), tag = one(sp.tag), page = pageNo(sp.page);
  const f = { category: "library", q, tag: tag || undefined };
  const [items, total, tags] = await Promise.all([listPosts({ ...f, page }), countPosts(f), listTags("library")]);
  return (
    <>
      <PageHead title="المكتبة" crumbs={[{ name: "المكتبة" }]}>كتب ومجلات ومعاجم مصطلحات متاحة للقراءة والتنزيل</PageHead>
      <div className="wrap py-10 lg:py-14">
        <form role="search" className="mb-10 flex flex-wrap items-end gap-3">
          <label className="grow sm:max-w-md"><span className="mb-1 block text-sm font-semibold">بحث في المكتبة</span><input name="q" type="search" defaultValue={q} className="field" /></label>
          <label><span className="mb-1 block text-sm font-semibold">التصنيف</span><select name="tag" defaultValue={tag} className="field min-w-44"><option value="">الكل</option>{tags.map((t) => <option key={t.slug} value={t.slug}>{t.name} ({t.n})</option>)}</select></label>
          <button className="btn">بحث</button>{(q || tag) && <Link href="/library" className="btn btn-quiet">إلغاء</Link>}
        </form>
        <h2 className="mb-6 text-soft">{countItems(total)}</h2>
        {items.length === 0 ? <Empty>لم نجد وثيقة بهذا الوصف.</Empty> : (
          <ul className="grid gap-x-10 gap-y-12 md:grid-cols-2">
            {items.map((b) => (
              <li key={b.id} className="grid grid-cols-[8.5rem_1fr] gap-6">
                <Link href={postHref(b)} tabIndex={-1} aria-hidden className="relative flex aspect-[3/4] flex-col justify-between bg-forest p-3 text-center text-white shadow-[inset_-7px_0_0_#0b6238,0_14px_28px_-12px_rgb(7_51_31/.6)]">
                  <span className="line-clamp-5 font-serif leading-relaxed font-bold">{stripMarks(b.title)}</span><span className="mx-auto h-1 w-8 bg-sun" />
                </Link>
                <div>
                  <h3 className="font-serif text-xl leading-relaxed font-bold"><Link href={postHref(b)} className="hover:underline underline-offset-8">{b.title}</Link></h3>
                  <p className="text-sm text-soft">أضيف في {formatDate(b.publishedAt)}</p>
                  {b.documentUrl && <a href={b.documentUrl} target="_blank" rel="noopener noreferrer" className="btn mt-4"><BookOpen aria-hidden size={18} />قراءة</a>}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={page} total={total} size={18} href={(n) => qs("/library", { q, tag, page: n })} />
      </div>
    </>
  );
}
