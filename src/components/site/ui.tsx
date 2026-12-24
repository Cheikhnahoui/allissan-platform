import { ArrowLeft, FileText, Headphones, Images, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatDate, stripMarks } from "@/lib/arabic";
import { postHref, type PostCard } from "@/lib/queries";

/** كلمة مضبوطة بالشكل يظهر تشكيلها بلون مغاير للحروف. طبقة الحروف في ::before فلا يتكرر النص في الصفحة */
export function Harakat({ text, className = "" }: { text: string; className?: string }) {
  return <span className={`harakat ${className}`} data-letters={stripMarks(text)}>{text}</span>;
}

export function DateText({ date, className = "" }: { date: Date; className?: string }) {
  return <time dateTime={date.toISOString()} className={className}>{formatDate(date)}</time>;
}

export function SectionHead({ title, href, more = "عرض الكل", children }: { title: string; href?: string; more?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end md:mb-8 justify-between gap-x-6 gap-y-2">
      <div>
        <h2 className="font-serif text-3xl leading-snug font-bold md:text-[2.75rem] md:leading-snug">{title}</h2>
        {children && <p className="mt-1 max-w-2xl opacity-80">{children}</p>}
      </div>
      {href && <Link href={href} className="group inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-8 hover:underline">{more}<ArrowLeft aria-hidden size={18} className="transition-transform group-hover:-translate-x-1" /></Link>}
    </div>
  );
}

const KIND_ICON = { video: Play, audio: Headphones, gallery: Images, document: FileText, text: null };

export function Thumb({ post, sizes, className = "", priority = false }: { post: PostCard; sizes: string; className?: string; priority?: boolean }) {
  const Icon = KIND_ICON[post.kind];
  return (
    <span className={`relative block overflow-hidden rounded-[3px] bg-mist ${className}`}>
      {post.coverUrl
        ? <Image src={post.coverUrl} alt="" fill sizes={sizes} priority={priority} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        : <span aria-hidden className="absolute inset-0 grid place-items-center bg-forest font-serif text-7xl text-sun">{stripMarks(post.title).match(/[ء-ي]/)?.[0]}</span>}
      {Icon && <span className="absolute bottom-3 start-3 grid size-11 place-items-center rounded-full bg-sun text-forest"><Icon aria-hidden size={19} fill={post.kind === "video" ? "currentColor" : "none"} /></span>}
    </span>
  );
}

export function Meta({ post, showCategory = false }: { post: PostCard; showCategory?: boolean }) {
  return (
    <p className="flex flex-wrap gap-x-3 text-sm opacity-80">
      {showCategory && <span className="font-semibold">{post.categoryName}</span>}
      {post.author && <span>{post.author}</span>}
      <DateText date={post.publishedAt} />
    </p>
  );
}

/** بطاقة بصورة فوق النص. في الهاتف تصير سطراً بصورة صغيرة، إلا ألبومات الصور والبطاقة البارزة (big) */
export function Card({ post, sizes = "(min-width:1024px) 25rem, (min-width:640px) 45vw, 92vw", showCategory, big = post.kind === "gallery" }: { post: PostCard; sizes?: string; showCategory?: boolean; big?: boolean }) {
  return (
    <article className={`group relative ${big ? "" : "max-sm:grid max-sm:grid-cols-[7.5rem_1fr] max-sm:items-start max-sm:gap-4"}`}>
      <Thumb post={post} sizes={sizes} className={big ? "aspect-[16/10]" : "aspect-[4/3] sm:aspect-[16/10]"} />
      <div className={big ? "mt-3 sm:mt-4" : "sm:mt-4"}>
        <h3 className={`font-serif leading-relaxed font-bold sm:text-xl ${big ? "text-xl" : "text-lg max-sm:leading-[1.65]"}`}><Link href={postHref(post)} className={`after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8 ${big ? "" : "max-sm:line-clamp-3"}`}>{post.title}</Link></h3>
        <div className="mt-1"><Meta post={post} showCategory={showCategory} /></div>
      </div>
    </article>
  );
}

/** سطر بصورة صغيرة في كل المقاسات: للقوائم الجانبية */
export function Compact({ post, className = "" }: { post: PostCard; className?: string }) {
  return (
    <li className={`group relative grid grid-cols-[7.5rem_1fr] items-start gap-4 py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-5 ${className}`}>
      <Thumb post={post} sizes="9.5rem" className="aspect-[4/3]" />
      <div><h3 className="font-serif text-lg leading-[1.65] font-bold sm:text-xl sm:leading-[1.65]"><Link href={postHref(post)} className="line-clamp-3 after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{post.title}</Link></h3><DateText date={post.publishedAt} className="text-sm opacity-80" /></div>
    </li>
  );
}

/** سطر نصي: للمقالات ونتائج البحث */
export function Row({ post, showCategory, excerpt = true, level: H = "h3" }: { post: PostCard; showCategory?: boolean; excerpt?: boolean; level?: "h2" | "h3" }) {
  return (
    <article className="group relative border-t border-line py-4 sm:py-6">
      <H className="font-serif text-xl leading-relaxed font-bold sm:text-2xl sm:leading-relaxed"><Link href={postHref(post)} className="after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-8">{post.title}</Link></H>
      {excerpt && post.excerpt && <p className="mt-1 line-clamp-2 max-w-[70ch] text-soft">{post.excerpt}</p>}
      <div className="mt-2"><Meta post={post} showCategory={showCategory} /></div>
    </article>
  );
}

export type Crumb = { name: string; href?: string };
export function PageHead({ title, crumbs, children }: { title: string; crumbs: Crumb[]; children?: ReactNode }) {
  return (
    <header className="bg-forest text-white">
      <div className="wrap py-6 md:py-12">
        <Crumbs items={crumbs} />
        <h1 className="mt-2 font-serif text-4xl leading-snug font-bold md:text-6xl md:leading-tight">{title}</h1>
        {children && <div className="mt-2 max-w-2xl text-white/85 md:text-lg">{children}</div>}
      </div>
    </header>
  );
}

export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="مسار التصفح" className="text-sm">
      <ol className="flex flex-wrap gap-x-2">
        {[{ name: "الرئيسية", href: "/" }, ...items].map((c, i) => (
          <li key={i} className="flex gap-2">{i > 0 && <span aria-hidden className="opacity-60">/</span>}{c.href ? <Link href={c.href} className="underline-offset-4 hover:underline">{c.name}</Link> : <span aria-current="page" className="opacity-80">{c.name}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function Pagination({ page, total, size, href }: { page: number; total: number; size: number; href: (p: number) => string }) {
  const last = Math.ceil(total / size);
  if (last <= 1) return null;
  const nums = [...new Set([1, page - 1, page, page + 1, last])].filter((n) => n >= 1 && n <= last);
  const cls = "grid min-h-11 min-w-11 place-items-center rounded-[3px] px-3 font-semibold";
  return (
    <nav aria-label="صفحات القائمة" className="mt-12 flex flex-wrap items-center justify-center gap-1">
      {page > 1 && <Link className={`${cls} hover:bg-mist`} href={href(page - 1)}>السابق</Link>}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1">
          {i > 0 && n - nums[i - 1] > 1 && <span aria-hidden className="px-1">…</span>}
          {n === page ? <span aria-current="page" className={`${cls} bg-leaf text-white`}>{n}</span> : <Link aria-label={`صفحة ${n}`} className={`${cls} hover:bg-mist`} href={href(n)}>{n}</Link>}
        </span>
      ))}
      {page < last && <Link className={`${cls} hover:bg-mist`} href={href(page + 1)}>التالي</Link>}
    </nav>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-[3px] bg-mist p-8 text-lg">{children}</div>;
}
