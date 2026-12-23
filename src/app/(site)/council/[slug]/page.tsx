import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/site/ui";
import { htmlToText, excerptOf } from "@/lib/arabic";
import { COUNCIL_PAGES } from "@/lib/constants";
import { getPage } from "@/lib/queries";

export const revalidate = 3600;
export const generateStaticParams = () => COUNCIL_PAGES.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
const load = async (params: Props["params"]) => { const { slug } = await params; return COUNCIL_PAGES.some((p) => p.slug === slug) ? getPage(slug) : undefined; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  if (!p) notFound();
  return { title: p.title, description: excerptOf(p.body, 160), alternates: { canonical: `/council/${p.slug}` } };
}

export default async function Page({ params }: Props) {
  const p = await load(params);
  if (!p) notFound();
  const toc: string[] = [];
  const body = p.body.replace(/<h2>(.*?)<\/h2>/g, (_, t: string) => `<h2 id="s${toc.push(htmlToText(t))}">${t}</h2>`);
  return (
    <>
      <PageHead title={p.title} crumbs={[{ name: "المجلس", href: "/council" }, { name: p.title }]} />
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[17rem_1fr] lg:gap-16 lg:py-16">
        <aside className="no-print lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto">
          <nav aria-label="صفحات المجلس"><ul className="flex flex-wrap gap-x-5 lg:block">{COUNCIL_PAGES.map((c) => <li key={c.slug}><Link href={`/council/${c.slug}`} aria-current={c.slug === p.slug ? "page" : undefined} className="flex min-h-11 items-center font-semibold hover:text-leaf aria-[current]:text-leaf aria-[current]:underline aria-[current]:decoration-sun aria-[current]:decoration-3 aria-[current]:underline-offset-8">{c.name}</Link></li>)}</ul></nav>
          {toc.length > 3 && <details className="mt-6 border-t border-line pt-4 lg:open:block" open><summary className="font-bold">فهرس النص</summary><ol className="mt-2 text-[.95rem]">{toc.map((t, i) => <li key={i}><a href={`#s${i + 1}`} className="block py-1.5 text-soft hover:text-leaf">{t}</a></li>)}</ol></details>}
        </aside>
        <div className="prose-ar max-w-[44rem]" dangerouslySetInnerHTML={{ __html: body }} />
      </div>
    </>
  );
}
