import Link from "next/link";
import { notFound } from "next/navigation";
import { countItems } from "@/lib/arabic";
import { PAGE_SIZE, SECTIONS } from "@/lib/constants";
import { countPosts, getCategory, listPosts, listTags, listYears } from "@/lib/queries";
import { Card, Empty, PageHead, Pagination, Row } from "./ui";

export type Search = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export const pageNo = (v: string | string[] | undefined) => Math.min(Math.max(1, Math.trunc(Number(one(v))) || 1), 10_000);
export function qs(base: string, params: Record<string, string | number | undefined>) {
  const u = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== "" && v !== 1).map(([k, v]) => [k, String(v)]));
  return u.size ? `${base}?${u}` : base;
}

export async function CategoryListing({ slug, searchParams }: { slug: string; searchParams: Search }) {
  const cat = await getCategory(slug);
  if (!cat) notFound();
  const sp = await searchParams;
  const page = pageNo(sp.page), tag = one(sp.tag), year = /^\d{4}$/.test(one(sp.year)) ? Number(one(sp.year)) : undefined, q = one(sp.q).slice(0, 100);
  const filter = { category: slug, tag: tag || undefined, year, q };
  const [items, total, tags, years] = await Promise.all([listPosts({ ...filter, page }), countPosts(filter), listTags(slug), listYears(slug)]);
  const section = cat.section in SECTIONS ? SECTIONS[cat.section as keyof typeof SECTIONS] : null;
  const filtered = !!(tag || year || q);
  const text = cat.kind === "text" && cat.section !== "activities";

  return (
    <>
      <PageHead title={cat.name} crumbs={[...(section ? [{ name: section.name, href: section.path }] : []), { name: cat.name }]}>{cat.description}</PageHead>
      <div className="wrap py-6 lg:py-14">
        {(filtered || total > 6) && (
          <form className="mb-6 grid grid-cols-2 items-end gap-3 sm:mb-10 sm:flex sm:flex-wrap" role="search">
            <label className="col-span-2 min-w-52 grow sm:max-w-sm"><span className="mb-1 block text-sm font-semibold">بحث في {cat.name}</span><input type="search" name="q" defaultValue={q} className="field" /></label>
            {years.length > 1 && <label><span className="mb-1 block text-sm font-semibold">السنة</span><select name="year" defaultValue={year ?? ""} className="field sm:min-w-28"><option value="">الكل</option>{years.map((y) => <option key={y}>{y}</option>)}</select></label>}
            {tags.length > 1 && <label><span className="mb-1 block text-sm font-semibold">الموضوع</span><select name="tag" defaultValue={tag} className="field sm:min-w-44"><option value="">كل المواضيع</option>{tags.map((t) => <option key={t.slug} value={t.slug}>{t.name} ({t.n})</option>)}</select></label>}
            <button className="btn max-sm:col-span-2">تصفية</button>
            {filtered && <Link href={`/${slug}`} className="btn btn-quiet max-sm:col-span-2">إلغاء التصفية</Link>}
          </form>
        )}
        <h2 className="mb-4 text-soft sm:mb-6">{countItems(total)}{filtered && " مطابقة"}</h2>
        {items.length === 0 ? <Empty>{filtered ? "لم نجد مادة تطابق هذه الاختيارات. جرّب كلمة أقصر أو ألغِ التصفية." : "لم تُنشر مواد في هذا القسم بعد."}</Empty>
          : text ? <div className="max-w-4xl">{items.map((p) => <Row key={p.id} post={p} />)}</div>
            : <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-3">{items.map((p, i) => <Card key={p.id} post={p} {...(i === 0 && { big: true })} />)}</div>}
        <Pagination page={page} total={total} size={PAGE_SIZE} href={(n) => qs(`/${slug}`, { q, year, tag, page: n })} />
      </div>
    </>
  );
}
