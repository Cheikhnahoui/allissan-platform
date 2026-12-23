import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Card, PageHead, SectionHead } from "@/components/site/ui";
import { listPosts } from "@/lib/queries";
export const revalidate = 3600;
export const metadata: Metadata = { title: "مجلة اللسان", description: "حولية علمية محكّمة يصدرها مجلس اللسان العربي بموريتانيا", alternates: { canonical: "/magazine" } };

export default async function Page() {
  const tagged = await listPosts({ tag: "مجلة-اللسان", limit: 60 });
  const issues = tagged.filter((p) => p.category === "library" && p.documentUrl), news = tagged.filter((p) => p.category !== "library");
  return (
    <>
      <PageHead title="مجلة اللسان" crumbs={[{ name: "المكتبة", href: "/library" }, { name: "مجلة اللسان" }]}>حولية علمية محكّمة يصدرها المجلس</PageHead>
      <div className="wrap grid items-start gap-12 py-14 md:grid-cols-[18rem_1fr] lg:gap-20 lg:py-20">
        <figure><Image src="/brand/magazine-6.webp" alt="غلاف العدد السادس من مجلة اللسان" width={922} height={1200} priority sizes="18rem" className="shadow-[0_24px_48px_-16px_rgb(7_51_31/.5)]" /><figcaption className="mt-4 text-soft">غلاف العدد السادس، 1445هـ/2023</figcaption></figure>
        <div><SectionHead title="أعداد للقراءة" /><ul className="border-b border-line">{issues.map((i) => <li key={i.id} className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-5"><h3 className="font-serif text-2xl font-bold">{i.title}</h3><a className="btn" href={i.documentUrl} target="_blank" rel="noopener noreferrer"><BookOpen aria-hidden size={18} />قراءة العدد</a></li>)}</ul></div>
      </div>
      <section className="bg-mist py-14 lg:py-20"><div className="wrap"><SectionHead title="إصدارات المجلة ودعوات الاستكتاب" /><div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{news.map((p) => <Card key={p.id} post={p} />)}</div></div></section>
    </>
  );
}
