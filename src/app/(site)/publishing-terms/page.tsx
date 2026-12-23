import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/site/ui";
import { getPage } from "@/lib/queries";
export const revalidate = 3600;
export const metadata: Metadata = { title: "شروط النشر" };
/** النص خالٍ في الموقع القديم؛ تظهر الصفحة ورابطها حين ينشرها المجلس من لوحة التحكم */
export default async function Page() {
  const p = await getPage("publishing-terms");
  if (!p?.body) notFound();
  return <><PageHead title={p.title} crumbs={[{ name: p.title }]} /><div className="prose-ar mx-auto max-w-[44rem] px-5 py-14" dangerouslySetInnerHTML={{ __html: p.body }} /></>;
}
