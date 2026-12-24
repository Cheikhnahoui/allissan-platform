import { Mail, MapPin, Phone, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { COUNCIL_PAGES, SECTIONS } from "@/lib/constants";
import { getNav } from "@/lib/nav";
import { getPage, getSettings } from "@/lib/queries";
import { FacebookIcon, YoutubeIcon } from "./icons";
import { DesktopNav, MobileNav, TabBar } from "./nav";
import { Today } from "./today";

const list = (s: string) => s.split("/").map((x) => x.trim()).filter(Boolean);

function Social({ s }: { s: { facebook: string; youtube: string } }) {
  const cls = "grid size-11 place-items-center rounded-full hover:bg-white/15";
  return (
    <div className="flex">
      {s.facebook && <a className={cls} href={s.facebook} target="_blank" rel="noopener noreferrer" aria-label="صفحة المجلس على فيسبوك"><FacebookIcon /></a>}
      {s.youtube && <a className={cls} href={s.youtube} target="_blank" rel="noopener noreferrer" aria-label="قناة المجلس على يوتيوب"><YoutubeIcon /></a>}
    </div>
  );
}

export async function Header() {
  const [nav, s] = await Promise.all([getNav(), getSettings()]);
  return (
    <>
      <div className="no-print hidden bg-forest text-sm text-white lg:block">
        <div className="wrap flex min-h-11 items-center justify-between gap-4">
          <Today />
          <div className="flex items-center gap-4">
            {list(s.emails)[0] && <a dir="ltr" className="hidden underline-offset-4 hover:underline sm:inline" href={`mailto:${list(s.emails)[0]}`}>{list(s.emails)[0]}</a>}
            <Social s={s} />
          </div>
        </div>
      </div>
      <header className="no-print sticky top-0 z-30 border-b border-line bg-white">
        <div className="wrap flex min-h-16 items-center lg:min-h-20 justify-between gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <Image src="/brand/logo.png" alt="" width={58} height={58} priority className="size-11 lg:size-[58px]" />
            <span className="font-serif leading-tight font-bold"><span className="block text-lg lg:text-xl xl:text-2xl">مجلس اللسان العربي</span><span className="text-sm font-normal text-soft lg:text-base">بموريتانيا</span></span>
          </Link>
          <DesktopNav items={nav} />
          <div className="flex items-center">
            <Link href="/search" aria-label="البحث في الموقع" className="hidden size-12 place-items-center rounded-full hover:bg-mist lg:grid"><Search aria-hidden size={21} /></Link>
            <MobileNav items={nav} />
          </div>
        </div>
      </header>
      <TabBar />
    </>
  );
}

export async function Footer() {
  const [nav, s, terms] = await Promise.all([getNav(), getSettings(), getPage("publishing-terms")]);
  const col = (title: string, items: { name: string; href: string }[], wide = false) => (
    <nav aria-label={title} className={wide ? "max-lg:col-span-2" : ""}><h2 className="mb-3 font-bold text-sun">{title}</h2><ul className={wide ? "gap-6 max-lg:columns-2" : ""}>{items.map((i) => <li key={i.href}><Link className="inline-block py-1 underline-offset-4 hover:underline" href={i.href}>{i.name}</Link></li>)}</ul></nav>
  );
  return (
    <footer className="no-print bg-forest text-white">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:gap-10 lg:py-14">
        <div className="max-lg:col-span-2">
          <div className="flex items-center gap-3"><Image src="/brand/logo.png" alt="" width={72} height={72} /><p className="font-serif text-2xl leading-snug font-bold">{s.siteName}</p></div>
          <p className="mt-4 max-w-sm text-white/85">{s.tagline}</p>
          <address className="mt-5 space-y-2 not-italic">
            <p className="flex gap-2"><MapPin aria-hidden size={18} className="mt-1.5 shrink-0 text-sun" />{s.address}، {s.postbox}</p>
            <p className="flex gap-2"><Phone aria-hidden size={18} className="mt-1.5 shrink-0 text-sun" /><span className="flex flex-wrap gap-x-4">{list(s.phones).map((p) => <a key={p} dir="ltr" className="hover:underline" href={`tel:+222${p}`}>{p}</a>)}</span></p>
            <p className="flex gap-2"><Mail aria-hidden size={18} className="mt-1.5 shrink-0 text-sun" /><span className="flex flex-wrap gap-x-4">{list(s.emails).map((m) => <a key={m} dir="ltr" className="hover:underline" href={`mailto:${m}`}>{m}</a>)}</span></p>
          </address>
          <div className="-ms-3 mt-3"><Social s={s} /></div>
        </div>
        {col("المجلس", COUNCIL_PAGES.map((p) => ({ name: p.name, href: `/council/${p.slug}` })))}
        {col("المحتوى", [...(nav[1].children ?? []), ...(nav[2].children ?? [])])}
        {col("مصادر", [{ name: "المكتبة", href: "/library" }, { name: "مجلة اللسان", href: "/magazine" }, { name: "المعجم", href: "/lexicon" }, { name: SECTIONS.media.name, href: SECTIONS.media.path }, { name: "الوسوم", href: "/tags" }, { name: "مواقع ذات صلة", href: "/links" }, { name: "اتصل بنا", href: "/contact" }, ...(terms ? [{ name: "شروط النشر", href: "/publishing-terms" }] : [])], true)}
      </div>
      <div className="border-t border-white/20"><p className="wrap py-5 text-sm text-white/80">جميع الحقوق محفوظة © {s.siteName}</p></div>
    </footer>
  );
}
