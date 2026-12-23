import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHead } from "@/components/site/ui";
import { formatDate } from "@/lib/arabic";
import { activeAnnouncements } from "@/lib/queries";
export const revalidate = 3600;
export const metadata: Metadata = { title: "الإعلانات", alternates: { canonical: "/announcements" } };
export default async function Page() {
  const items = await activeAnnouncements();
  return (
    <>
      <PageHead title="الإعلانات" crumbs={[{ name: "الإعلانات" }]} />
      <div className="wrap max-w-4xl py-12">
        {items.length ? items.map((a) => (
          <article key={a.id} className="border-b border-line py-6">
            <h2 className="font-serif text-2xl leading-relaxed font-bold">{a.url ? <Link href={a.url} className="hover:underline underline-offset-8">{a.title}</Link> : a.title}</h2>
            {a.details && <p className="mt-1">{a.details}</p>}
            {a.startsAt && <p className="text-soft">من {formatDate(a.startsAt)}{a.endsAt && ` إلى ${formatDate(a.endsAt)}`}</p>}
          </article>
        )) : <Empty>لا إعلانات سارية الآن. تابع <Link className="link" href="/news">الأخبار</Link>.</Empty>}
      </div>
    </>
  );
}
