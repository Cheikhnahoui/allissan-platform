import { Download, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/site/gallery";
import { ShareBar } from "@/components/site/share";
import { Card, Crumbs, DateText, SectionHead } from "@/components/site/ui";
import { VideoPlayer } from "@/components/site/video";
import { countNoun, readingMinutes, youtubeId } from "@/lib/arabic";
import { SECTIONS, SITE_URL } from "@/lib/constants";
import { getPost, neighbours, postHref, relatedPosts } from "@/lib/queries";

export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ category: string; slug: string }> };
const load = async (params: Props["params"]) => { const { category, slug } = await params; return getPost(decodeURIComponent(category), decodeURIComponent(slug)); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  if (!p) notFound();
  return {
    title: p.title, description: p.excerpt || p.title, authors: p.author ? [{ name: p.author }] : undefined, alternates: { canonical: postHref(p) },
    openGraph: { type: "article", title: p.title, description: p.excerpt || undefined, url: postHref(p), publishedTime: p.publishedAt.toISOString(), images: [p.coverUrl || "/brand/og.jpg"] },
  };
}

export default async function PostPage({ params }: Props) {
  const p = await load(params);
  if (!p) notFound();
  const [related, { newer, older }] = await Promise.all([relatedPosts(p.id, p.category), neighbours(p.category, p.publishedAt, p.id)]);
  const video = youtubeId(p.videoUrl);
  const section = p.section in SECTIONS ? SECTIONS[p.section as keyof typeof SECTIONS] : null;
  const gallery = p.images.filter((i) => i.url !== p.coverUrl || p.kind === "gallery");
  const long = p.body.length > 1500;
  const ld = {
    "@context": "https://schema.org", "@type": p.section === "activities" ? "NewsArticle" : "Article", headline: p.title, datePublished: p.publishedAt, dateModified: p.updatedAt, inLanguage: "ar",
    image: p.coverUrl ? [new URL(p.coverUrl, SITE_URL).href] : undefined, mainEntityOfPage: SITE_URL + postHref(p), author: p.author ? { "@type": "Person", name: p.author } : { "@type": "Organization", name: "مجلس اللسان العربي بموريتانيا" },
    publisher: { "@type": "Organization", name: "مجلس اللسان العربي بموريتانيا", logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/logo.png` } },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <article className="pb-16">
        <header className="mx-auto max-w-4xl px-5 pt-5 pb-5 md:pt-12 md:pb-8">
          <Crumbs items={[...(section ? [{ name: section.name, href: section.path }] : []), { name: p.categoryName, href: `/${p.category}` }]} />
          <h1 className="mt-3 font-serif text-3xl leading-[1.6] font-bold md:mt-5 md:text-5xl md:leading-[1.5]">{p.title}</h1>
          <div className="mt-3 flex flex-wrap items-center md:mt-5 gap-x-5 gap-y-1 text-soft">
            {p.author && <span className="text-lg font-bold text-ink">{p.author}</span>}
            <DateText date={p.publishedAt} />
            {long && <span>قراءة {countNoun(readingMinutes(p.body), ["دقيقة", "دقيقتين", "دقائق", "دقيقة"])}</span>}
          </div>
        </header>
        <div className="mx-auto max-w-4xl px-5">
          {video ? <VideoPlayer id={video} title={p.title} cover={p.coverUrl} />
            : p.coverUrl && p.kind !== "gallery" && !p.body.includes(p.coverUrl) && (
              <a href={p.coverUrl} className="block max-sm:-mx-5" aria-label="عرض الصورة بحجمها الكامل">{/* بالمقاس الأصلي: كثير من صور الأرشيف صغير ويفسده التكبير */}<img src={p.coverUrl} alt="" fetchPriority="high" className="mx-auto max-h-[34rem] max-w-full sm:rounded-[3px]" /></a>
            )}
        </div>
        <div className="mx-auto max-w-[44rem] px-5">
          {p.body && <div className="prose-ar mt-6 md:mt-10" dangerouslySetInnerHTML={{ __html: p.body }} />}
          {(p.documentUrl || p.audioUrl) && (
            <p className="mt-10 flex flex-wrap gap-3">
              {p.documentUrl && <a className="btn" href={p.documentUrl} target="_blank" rel="noopener noreferrer"><Download aria-hidden size={18} />فتح الوثيقة</a>}
              {p.audioUrl && !/\.mp3$/.test(p.audioUrl) && <a className="btn" href={p.audioUrl} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden size={18} />الاستماع في الموقع المصدر</a>}
            </p>
          )}
          {/\.mp3$/.test(p.audioUrl) && <audio controls preload="none" src={p.audioUrl} className="mt-8 w-full" />}
        </div>
        {gallery.length > 0 && <div className="wrap mt-12"><Gallery images={gallery.map((g) => ({ url: g.url, caption: g.caption }))} title={p.title} /></div>}
        <footer className="no-print mx-auto mt-12 max-w-[44rem] px-5">
          {p.tags.length > 0 && <ul aria-label="الوسوم" className="mb-6 flex flex-wrap gap-2">{p.tags.map((t) => <li key={t.slug}><Link href={`/tags/${encodeURIComponent(t.slug)}`} className="inline-block rounded-[3px] bg-mist px-3 py-1.5 hover:bg-line">{t.name}</Link></li>)}</ul>}
          <ShareBar title={p.title} url={SITE_URL + postHref(p)} />
          {(newer || older) && (
            <nav aria-label="مواد القسم" className="mt-10 grid border-t border-line sm:grid-cols-2">
              {older ? <Link href={postHref(older)} className="py-5 hover:text-leaf sm:pe-6"><span className="text-sm text-soft">الأقدم</span><span className="block font-serif text-lg font-bold">{older.title}</span></Link> : <span />}
              {newer && <Link href={postHref(newer)} className="border-t border-line py-5 hover:text-leaf sm:border-s sm:border-t-0 sm:ps-6"><span className="text-sm text-soft">الأحدث</span><span className="block font-serif text-lg font-bold">{newer.title}</span></Link>}
            </nav>
          )}
        </footer>
      </article>
      {related.length > 0 && <aside className="no-print band bg-mist"><div className="wrap"><SectionHead title="مواد ذات صلة" /><div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">{related.map((r) => <Card key={r.id} post={r} showCategory />)}</div></div></aside>}
    </>
  );
}
