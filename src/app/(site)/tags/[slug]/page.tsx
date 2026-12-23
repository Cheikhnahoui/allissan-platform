import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageNo, qs, type Search } from "@/components/site/listing";
import { PageHead, Pagination, Row } from "@/components/site/ui";
import { countItems } from "@/lib/arabic";
import { PAGE_SIZE } from "@/lib/constants";
import { countPosts, getTag, listPosts } from "@/lib/queries";
type Props = { params: Promise<{ slug: string }>; searchParams: Search };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTag(decodeURIComponent((await params).slug));
  if (!t) notFound();
  return { title: t.name, description: `مواد المجلس في موضوع: ${t.name}`, alternates: { canonical: `/tags/${encodeURIComponent(t.slug)}` } };
}
export default async function Page({ params, searchParams }: Props) {
  const t = await getTag(decodeURIComponent((await params).slug));
  if (!t) notFound();
  const page = pageNo((await searchParams).page);
  const [items, total] = await Promise.all([listPosts({ tag: t.slug, page }), countPosts({ tag: t.slug })]);
  return <><PageHead title={t.name} crumbs={[{ name: "الوسوم", href: "/tags" }, { name: t.name }]}>{countItems(total)}</PageHead><div className="wrap max-w-4xl py-10">{items.map((p) => <Row key={p.id} post={p} showCategory level="h2" />)}<Pagination page={page} total={total} size={PAGE_SIZE} href={(n) => qs(`/tags/${encodeURIComponent(t.slug)}`, { page: n })} /></div></>;
}
