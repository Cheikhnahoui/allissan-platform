import { ExternalLink, LogOut } from "lucide-react";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/nav";
import { db, messages } from "@/db";
import { can, requireUser } from "@/lib/auth";
import { logout } from "../actions";
export const metadata: Metadata = { title: { default: "لوحة التحكم", template: "%s | لوحة التحكم" }, robots: { index: false } };
const ROLE = { admin: "مدير", editor: "محرر", author: "كاتب" };

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const editor = can(user, "editor"), admin = can(user, "admin");
  const unread = editor ? await db.$count(messages, eq(messages.read, false)) : 0;
  const items = [
    { href: "/admin", name: "نظرة عامة" }, { href: "/admin/posts", name: "المواد" }, { href: "/admin/media", name: "الوسائط" },
    ...(editor ? [{ href: "/admin/categories", name: "الأقسام والوسوم" }, { href: "/admin/pages", name: "صفحات المجلس" }, { href: "/admin/announcements", name: "الإعلانات" }, { href: "/admin/lexicon", name: "المعجم" }, { href: "/admin/messages", name: "الرسائل", badge: unread }] : []),
    ...(admin ? [{ href: "/admin/users", name: "المستخدمون" }, { href: "/admin/settings", name: "بيانات الموقع" }] : []),
    { href: "/admin/account", name: "حسابي" },
  ];
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="bg-forest text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto">
        <p className="px-5 pt-5 pb-3 font-serif text-xl leading-snug font-bold">مجلس اللسان العربي</p>
        <AdminNav items={items} />
        <div className="flex flex-wrap items-center gap-x-5 border-t border-white/20 p-5 text-sm lg:mt-auto lg:block">
          <p><span className="block font-bold">{user.name}</span>{ROLE[user.role]}</p>
          <Link href="/" target="_blank" className="flex min-h-11 items-center gap-2 hover:underline"><ExternalLink aria-hidden size={16} />عرض الموقع</Link>
          <form action={logout}><button className="flex min-h-11 items-center gap-2 hover:underline"><LogOut aria-hidden size={16} />تسجيل الخروج</button></form>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 lg:px-10">{children}</main>
    </div>
  );
}
