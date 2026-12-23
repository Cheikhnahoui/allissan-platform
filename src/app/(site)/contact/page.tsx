import type { Metadata } from "next";
import { PageHead } from "@/components/site/ui";
import { getSettings } from "@/lib/queries";
import { ContactForm } from "./form";
export const revalidate = 3600;
export const metadata: Metadata = { title: "اتصل بنا", description: "عنوان المجلس وهواتفه وبريده ونموذج المراسلة", alternates: { canonical: "/contact" } };
export default async function Page() {
  const s = await getSettings();
  const split = (v: string) => v.split("/").map((x) => x.trim()).filter(Boolean);
  return (
    <>
      <PageHead title="اتصل بنا" crumbs={[{ name: "اتصل بنا" }]}>للاستعلام، يمكن الاتصال بالأمانة العامة، أو زيارة مقر المجلس.</PageHead>
      <div className="wrap grid gap-14 py-14 lg:grid-cols-[1fr_1.5fr] lg:gap-20 lg:py-20">
        <dl className="space-y-6 text-lg [&_dt]:text-base [&_dt]:text-soft">
          <div><dt>المقر</dt><dd>{s.address}</dd></div>
          <div><dt>الهاتف</dt>{split(s.phones).map((p) => <dd key={p}><a dir="ltr" className="link" href={`tel:+222${p}`}>{p}</a></dd>)}</div>
          <div><dt>صندوق البريد</dt><dd>{s.postbox}</dd></div>
          <div><dt>البريد الإلكتروني</dt>{split(s.emails).map((m) => <dd key={m}><a dir="ltr" className="link" href={`mailto:${m}`}>{m}</a></dd>)}</div>
        </dl>
        <section aria-labelledby="write"><h2 id="write" className="mb-6 font-serif text-4xl font-bold">اكتب إلينا</h2><ContactForm /></section>
      </div>
    </>
  );
}
