import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHead } from "@/components/site/ui";
import { COUNCIL_PAGES } from "@/lib/constants";
import { getPage, listPosts, postHref } from "@/lib/queries";

export const revalidate = 3600;
export const metadata: Metadata = { title: "المجلس", description: "التعريف بمجلس اللسان العربي بموريتانيا: تأسيسه ورسالته ونصوصه ولجانه وهيئاته", alternates: { canonical: "/council" } };

export default async function Page() {
  const [page, [opening]] = await Promise.all([getPage("council"), listPosts({ q: "تدشين المقر الدائم لمجلس اللسان", limit: 1 })]);
  return (
    <>
      <PageHead title="المجلس" crumbs={[{ name: "المجلس" }]}>بيت خبرة وبحث في علوم اللغة العربية وقضاياها</PageHead>
      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-20">
        <div>
          {page && <div className="prose-ar" dangerouslySetInnerHTML={{ __html: page.body }} />}
          <ul className="mt-10">{COUNCIL_PAGES.map((p) => <li key={p.slug} className="border-t border-line"><Link href={`/council/${p.slug}`} className="flex min-h-16 items-center font-serif text-2xl font-bold hover:text-leaf">{p.name}</Link></li>)}</ul>
        </div>
        <figure className="lg:sticky lg:top-28 lg:self-start">
          <Image src="/brand/og.jpg" alt="واجهة مقر مجلس اللسان العربي في نواكشوط" width={1200} height={630} sizes="(min-width:1024px) 32rem, 94vw" className="rounded-[3px]" />
          <figcaption className="mt-3 text-soft">المقر الدائم للمجلس في نواكشوط. {opening && <Link className="link" href={postHref(opening)}>خبر التدشين</Link>}</figcaption>
        </figure>
      </div>
    </>
  );
}
