import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Harakat, PageHead } from "@/components/site/ui";
import { one, type Search } from "@/components/site/listing";
import { listPosts, postHref, searchLexicon } from "@/lib/queries";
export const metadata: Metadata = { title: "المعجم", description: "مداخل لغوية من المعالجات التي نشرها مجلس اللسان العربي بموريتانيا", alternates: { canonical: "/lexicon" } };

export default async function Page({ searchParams }: { searchParams: Search }) {
  const q = one((await searchParams).q).slice(0, 60);
  const [entries, related] = await Promise.all([searchLexicon(q), listPosts({ tag: "المعجم-التاريخي", limit: 5 })]);
  return (
    <>
      <PageHead title="المعجم" crumbs={[{ name: "المعجم" }]}>
        <p>مداخل مقتبسة من المعالجات اللغوية التي نشرها المجلس، مع مصدر كل مدخل</p>
        <form role="search" className="mt-6 flex max-w-xl gap-2"><label className="grow"><span className="sr-only">كلمة أو جذر</span><input name="q" type="search" defaultValue={q} placeholder="كلمة أو جذر" className="field min-h-13" /></label><button className="btn min-h-13 bg-sun text-forest hover:bg-white">ابحث</button></form>
      </PageHead>
      <div className="wrap grid gap-14 py-12 lg:grid-cols-[1.8fr_1fr] lg:py-16">
        <div>
          <h2 className="sr-only">المداخل</h2>
          {entries.length ? (
            <dl>{entries.map((e) => (
              <div key={e.id} className="border-b border-line py-7 first:pt-0">
                <dt className="flex flex-wrap items-baseline gap-x-4"><Harakat text={e.headword} className="font-serif text-4xl leading-[1.8] font-bold" />{e.root && <Link href={`/lexicon?q=${encodeURIComponent(e.root)}`} className="text-soft hover:underline">الجذر: {e.root.split("").join(" ")}</Link>}</dt>
                <dd><p className="mt-1 font-serif text-xl leading-loose">{e.definition}</p>{e.source && <p className="mt-2 text-sm text-soft">المصدر: {e.url ? <Link className="link" href={e.url}>{e.source}</Link> : e.source}</p>}</dd>
              </div>))}</dl>
          ) : <Empty>لا مدخل لـ«{q}» في المعجم. <Link className="link" href={`/search?q=${encodeURIComponent(q)}`}>ابحث عنها في كل الموقع</Link>.</Empty>}
        </div>
        <aside><h2 className="font-serif text-3xl font-bold">المعجم التاريخي للغة العربية</h2><p className="mt-1 text-soft">أخبار مشاركة المجلس في هذا المشروع.</p><ul className="mt-4">{related.map((p) => <li key={p.id} className="border-t border-line py-4"><Link className="font-serif text-lg leading-relaxed font-bold hover:text-leaf" href={postHref(p)}>{p.title}</Link></li>)}</ul></aside>
      </div>
    </>
  );
}
