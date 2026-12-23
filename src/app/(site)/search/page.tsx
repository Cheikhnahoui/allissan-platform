import { Search as Icon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { one, pageNo, qs, type Search } from "@/components/site/listing";
import { Empty, PageHead, Pagination, Row } from "@/components/site/ui";
import { countItems, normalizeArabic } from "@/lib/arabic";
import { PAGE_SIZE } from "@/lib/constants";
import { countPosts, getCategories, listPosts, searchLexicon } from "@/lib/queries";
export const metadata: Metadata = { title: "البحث", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 100).trim(), category = one(sp.in), page = pageNo(sp.page);
  const ok = normalizeArabic(q).length >= 2;
  const f = { q, category: category || undefined };
  const [cats, items, total, words] = await Promise.all([getCategories(), ok ? listPosts({ ...f, page }) : [], ok ? countPosts(f) : 0, ok && !category && page === 1 ? searchLexicon(q) : []]);
  return (
    <>
      <PageHead title="البحث" crumbs={[{ name: "البحث" }]}>
        <form role="search" className="mt-4 flex flex-wrap gap-2">
          <label className="min-w-56 grow"><span className="sr-only">كلمة البحث</span><input name="q" type="search" defaultValue={q} autoFocus={!q} placeholder="كلمة أو أكثر، بالتشكيل أو بدونه" className="field min-h-13" /></label>
          <label><span className="sr-only">القسم</span><select name="in" defaultValue={category} className="field min-h-13"><option value="">كل الأقسام</option>{cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select></label>
          <button className="btn min-h-13 bg-sun text-forest hover:bg-white"><Icon aria-hidden size={19} />ابحث</button>
        </form>
      </PageHead>
      <div className="wrap max-w-4xl py-10">
        {!q ? <Empty>اكتب كلمة للبحث في المقالات والأخبار والمحاضرات والندوات والمرئيات، أو <Link href="/tags" className="link">تصفّح المواضيع</Link>.</Empty>
          : !ok ? <Empty>اكتب حرفين على الأقل.</Empty>
            : <>
              <h2 role="status" className="mb-4 text-lg">{countItems(total)} عن «{q}»</h2>
              {words.length > 0 && <div className="mb-6 rounded-[3px] bg-mist p-5"><p className="font-bold">في المعجم</p>{words.slice(0, 3).map((w) => <p key={w.id} className="mt-1 font-serif text-lg"><Link className="link" href={`/lexicon?q=${encodeURIComponent(w.root || w.headword)}`}>{w.headword}</Link>: {w.definition}</p>)}</div>}
              {total === 0 && words.length === 0 && <Empty>لا نتائج. جرّب كلمة واحدة، أو احذف «ال» التعريف، أو اختر «كل الأقسام».</Empty>}
              {items.map((p) => <Row key={p.id} post={p} showCategory />)}
              <Pagination page={page} total={total} size={PAGE_SIZE} href={(n) => qs("/search", { q, in: category, page: n })} />
            </>}
      </div>
    </>
  );
}
