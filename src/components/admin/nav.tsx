"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function AdminNav({ items }: { items: { href: string; name: string; badge?: number }[] }) {
  const path = usePathname();
  return <nav aria-label="لوحة التحكم"><ul className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block">{items.map((i) => <li key={i.href}><Link href={i.href} aria-current={(i.href === "/admin" ? path === i.href : path.startsWith(i.href)) ? "page" : undefined} className="flex min-h-11 items-center justify-between gap-2 rounded-[3px] px-3 whitespace-nowrap hover:bg-white/10 aria-[current]:bg-sun aria-[current]:font-bold aria-[current]:text-forest">{i.name}{!!i.badge && <span className="rounded-full bg-sun px-2 text-sm font-bold text-forest">{i.badge}</span>}</Link></li>)}</ul></nav>;
}
