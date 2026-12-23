"use client";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavItem } from "@/lib/nav";

const isIn = (item: NavItem, path: string) => path === item.href || path.startsWith(item.href + "/") || !!item.children?.some((c) => path === c.href || path.startsWith(c.href + "/"));

export function DesktopNav({ items }: { items: NavItem[] }) {
  const path = decodeURIComponent(usePathname());
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => setOpen(null), [path]);
  return (
    <nav aria-label="القائمة الرئيسية" className="hidden lg:block" onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
      <ul className="flex">
        {items.map((it) => (
          <li key={it.href} className="relative flex items-center" onMouseEnter={() => setOpen(it.href)} onMouseLeave={() => setOpen(null)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null); }}>
            <Link href={it.href} aria-current={path === it.href ? "page" : undefined}
              className={`flex min-h-12 items-center ps-2.5 font-semibold whitespace-nowrap hover:text-leaf xl:ps-3.5 ${it.children ? "pe-0.5" : "pe-2.5 xl:pe-3.5"} ${isIn(it, path) ? "text-leaf underline decoration-sun decoration-3 underline-offset-[.6em]" : ""}`}>{it.name}</Link>
            {it.children && (
              <button type="button" aria-expanded={open === it.href} aria-label={`فروع ${it.name}`} onClick={() => setOpen(open === it.href ? null : it.href)} className="grid h-12 w-6 place-items-center">
                <ChevronDown aria-hidden size={15} className={`transition-transform ${open === it.href ? "rotate-180" : ""}`} />
              </button>
            )}
            {it.children && open === it.href && (
              <ul className="absolute start-0 top-full z-40 min-w-56 rounded-b-[3px] border-t-3 border-sun bg-white py-2 shadow-[0_18px_40px_-12px_rgb(7_51_31/.35)]">
                {it.children.map((c) => <li key={c.href + c.name}><Link href={c.href} className="block px-5 py-2 hover:bg-mist hover:text-leaf">{c.name}</Link></li>)}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MobileNav({ items }: { items: NavItem[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = decodeURIComponent(usePathname());
  useEffect(() => ref.current?.close(), [path]);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} aria-label="فتح القائمة" className="grid size-12 place-items-center lg:hidden"><Menu aria-hidden /></button>
      <dialog ref={ref} aria-label="القائمة" onClick={(e) => e.target === ref.current && ref.current?.close()}
        className="m-0 h-dvh max-h-none w-[min(22rem,88vw)] max-w-none overflow-y-auto bg-white text-ink backdrop:bg-forest/60">
        <div className="flex items-center justify-between p-4">
          <Link href="/" className="font-serif text-xl font-bold">مجلس اللسان العربي</Link>
          <button type="button" onClick={() => ref.current?.close()} aria-label="إغلاق القائمة" className="grid size-12 place-items-center"><X aria-hidden /></button>
        </div>
        <form action="/search" className="px-4 pb-3" role="search"><label className="relative block"><span className="sr-only">ابحث في الموقع</span><input name="q" type="search" placeholder="ابحث في الموقع" className="field pe-11" /><Search aria-hidden size={18} className="absolute end-3 top-3.5" /></label></form>
        <ul className="pb-10">
          {items.map((it) => (
            <li key={it.href} className="border-t border-line">
              {it.children ? (
                <details open={isIn(it, path)} className="group">
                  <summary className="flex min-h-13 list-none items-center justify-between px-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">{it.name}<ChevronDown aria-hidden size={18} className="transition-transform group-open:rotate-180" /></summary>
                  <ul className="pb-3">{it.children.map((c) => <li key={c.href + c.name}><Link href={c.href} aria-current={path === c.href ? "page" : undefined} className="block min-h-11 px-7 py-2 aria-[current]:font-bold aria-[current]:text-leaf">{c.name}</Link></li>)}</ul>
                </details>
              ) : <Link href={it.href} className="flex min-h-13 items-center px-4 text-lg font-semibold">{it.name}</Link>}
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
