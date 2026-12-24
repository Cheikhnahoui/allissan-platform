import type { Metadata } from "next";
import Link from "next/link";
import { countItems } from "@/lib/arabic";
import { SECTIONS, type SectionKey } from "@/lib/constants";
import { categoryCounts, getCategories, listPosts } from "@/lib/queries";
import { Card, PageHead, Row, SectionHead } from "./ui";

export const sectionMetadata = (key: SectionKey): Metadata => ({ title: SECTIONS[key].name, description: SECTIONS[key].description, alternates: { canonical: SECTIONS[key].path } });

export async function SectionPage({ section }: { section: SectionKey }) {
  const [cats, counts] = await Promise.all([getCategories(), categoryCounts()]);
  const mine = cats.filter((c) => c.section === section);
  const lists = await Promise.all(mine.map((c) => listPosts({ category: c.slug, limit: 3 })));
  return (
    <>
      <PageHead title={SECTIONS[section].name} crumbs={[{ name: SECTIONS[section].name }]}>{SECTIONS[section].description}</PageHead>
      <nav aria-label="فروع القسم" className="border-b border-line"><ul className="wrap flex gap-x-7 overflow-x-auto py-1 whitespace-nowrap [scrollbar-width:none] sm:flex-wrap sm:gap-x-8 sm:py-2">{mine.map((c) => <li key={c.id}><Link href={`/${c.slug}`} className="flex min-h-12 items-center gap-2 font-semibold hover:text-leaf">{c.name}{!!counts.get(c.slug) && <span className="text-sm font-normal text-soft">{counts.get(c.slug)}</span>}</Link></li>)}</ul></nav>
      {mine.map((c, i) => (lists[i].length > 0 || c.slug === "letters") && (
        <section key={c.id} className={`band ${i % 2 ? "bg-mist" : ""}`}>
          <div className="wrap">
            <SectionHead title={c.name} href={`/${c.slug}`} more={lists[i].length < 3 ? "فتح القسم" : `عرض ${countItems(counts.get(c.slug) ?? 0)}`}>{c.description}</SectionHead>
            {c.kind === "text" && section !== "activities" ? <div className="max-w-4xl">{lists[i].map((p) => <Row key={p.id} post={p} />)}</div>
              : c.slug === "letters" ? <Link href="/letters" className="font-africa block text-5xl leading-[2] text-leaf md:text-7xl md:leading-[2]" aria-label="افتح معرض الحرف">أ ب ج د هـ و ز</Link>
                : <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">{lists[i].map((p) => <Card key={p.id} post={p} />)}</div>}
          </div>
        </section>
      ))}
    </>
  );
}
