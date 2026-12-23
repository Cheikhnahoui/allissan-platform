import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Status, Title } from "@/components/admin/ui";
import { db, pages } from "@/db";
import { formatDate, htmlToText } from "@/lib/arabic";
import { requireUser } from "@/lib/auth";
export const metadata: Metadata = { title: "صفحات المجلس" };
export default async function Page() {
  await requireUser("editor");
  const rows = await db.select().from(pages).orderBy(asc(pages.id));
  return <><Title>صفحات المجلس</Title><ul>{rows.map((p) => <li key={p.id} className="flex items-center gap-4 border-t border-line py-3"><Link href={`/admin/pages/${p.id}`} className="grow text-lg font-semibold hover:text-leaf">{p.title}{!htmlToText(p.body) && <span className="ms-3 text-sm font-normal text-rubric">بلا نص</span>}</Link><span className="text-sm text-soft">{formatDate(p.updatedAt)}</span><Status status={p.status} /></li>)}</ul></>;
}
