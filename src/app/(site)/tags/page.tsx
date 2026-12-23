import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/site/ui";
import { countItems } from "@/lib/arabic";
import { listTags } from "@/lib/queries";
export const revalidate = 3600;
export const metadata: Metadata = { title: "الوسوم", description: "مواد المجلس مرتبة بحسب الموضوع", alternates: { canonical: "/tags" } };
export default async function Page() {
  const tags = await listTags();
  return <><PageHead title="الوسوم" crumbs={[{ name: "الوسوم" }]}>مواد المجلس مرتبة بحسب الموضوع</PageHead><ul className="wrap grid gap-x-12 py-12 sm:grid-cols-2 lg:grid-cols-3">{tags.map((t) => <li key={t.slug} className="border-b border-line"><Link href={`/tags/${encodeURIComponent(t.slug)}`} className="flex min-h-16 items-center justify-between gap-4 hover:text-leaf"><span className="font-serif text-xl font-bold">{t.name}</span><span className="text-sm text-soft">{countItems(t.n)}</span></Link></li>)}</ul></>;
}
