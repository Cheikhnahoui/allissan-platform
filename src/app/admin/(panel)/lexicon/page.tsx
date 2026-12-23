import { and, asc, like } from "drizzle-orm";
import type { Metadata } from "next";
import { AdminForm, Check, DeleteButton, Field } from "@/components/admin/form";
import { Editable, Title } from "@/components/admin/ui";
import { one, type Search } from "@/components/site/listing";
import { db, lexicon } from "@/db";
import { normalizeArabic } from "@/lib/arabic";
import { requireUser } from "@/lib/auth";
import { escapeLike } from "@/lib/queries";
import { deleteEntry, saveEntry } from "../../actions";
export const metadata: Metadata = { title: "المعجم" };
function Fields({ e }: { e?: typeof lexicon.$inferSelect }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {e && <input type="hidden" name="id" value={e.id} />}
      <Field name="headword" label="المدخل" defaultValue={e?.headword} hint="يُستحسن ضبطه بالشكل" /><Field name="root" label="الجذر" defaultValue={e?.root} />
      <Field className="sm:col-span-2" name="definition" label="الشرح" as="textarea" rows={4} defaultValue={e?.definition} /><Field name="source" label="المصدر" defaultValue={e?.source} /><Field name="url" label="رابط المصدر" dir="ltr" defaultValue={e?.url} />
      <Check name="published" label="منشور" defaultChecked={(e?.status ?? "published") === "published"} />
    </div>
  );
}
export default async function Page({ searchParams }: { searchParams: Search }) {
  await requireUser("editor");
  const q = one((await searchParams).q).slice(0, 60), words = normalizeArabic(q).split(" ").filter(Boolean);
  const rows = await db.select().from(lexicon).where(and(...words.map((w) => like(lexicon.searchText, `%${escapeLike(w)}%`)))).orderBy(asc(lexicon.root)).limit(100);
  return <><Title>المعجم</Title><div className="max-w-4xl"><form role="search" className="mb-6 flex gap-2"><label className="grow"><span className="sr-only">بحث في المداخل</span><input name="q" type="search" defaultValue={q} placeholder="كلمة أو جذر" className="field" /></label><button className="btn">بحث</button></form>{rows.map((e) => <Editable key={e.id} summary={<><b className="font-serif text-xl">{e.headword}</b> <span className="text-sm text-soft">{e.root}{e.status === "draft" && "، مسودة"}</span></>}><AdminForm action={saveEntry}><Fields e={e} /></AdminForm><DeleteButton action={deleteEntry} id={e.id} what={e.headword} /></Editable>)}{rows.length === 100 && <p className="py-3 text-soft">تظهر أول 100 نتيجة. ضيّق البحث لرؤية غيرها.</p>}<h2 className="mt-10 mb-4 text-xl font-bold">مدخل جديد</h2><AdminForm action={saveEntry} submit="إضافة المدخل" resetOnOk><Fields /></AdminForm></div></>;
}
