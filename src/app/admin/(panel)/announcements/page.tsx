import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { AdminForm, Check, DeleteButton, Field } from "@/components/admin/form";
import { Editable, Title } from "@/components/admin/ui";
import { announcements, db } from "@/db";
import { requireUser } from "@/lib/auth";
import { deleteAnnouncement, saveAnnouncement } from "../../actions";
export const metadata: Metadata = { title: "الإعلانات" };
const d = (x: Date | null | undefined) => x?.toISOString().slice(0, 10) ?? "";
function Fields({ a }: { a?: typeof announcements.$inferSelect }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {a && <input type="hidden" name="id" value={a.id} />}
      <Field className="sm:col-span-2" name="title" label="نص الإعلان" defaultValue={a?.title} /><Field name="details" label="تفصيل قصير" defaultValue={a?.details} hint="مثل المكان والتاريخ" /><Field name="url" label="الرابط" dir="ltr" defaultValue={a?.url} hint="مثل /events/1609" />
      <Field name="startsAt" label="بداية الفعالية" type="date" defaultValue={d(a?.startsAt)} /><Field name="endsAt" label="نهاية الفعالية" type="date" defaultValue={d(a?.endsAt)} hint="يختفي الإعلان بعدها بستين يوماً" />
      <Field name="sort" label="الترتيب" type="number" min={0} defaultValue={a?.sort ?? 0} /><div className="self-end"><Check name="active" label="ظاهر في الموقع" defaultChecked={a?.active ?? true} /></div>
    </div>
  );
}
export default async function Page() {
  await requireUser("editor");
  const rows = await db.select().from(announcements).orderBy(asc(announcements.sort), asc(announcements.id));
  return <><Title>الإعلانات</Title><div className="max-w-4xl">{rows.map((a) => <Editable key={a.id} summary={<><b>{a.title}</b>{!a.active && <span className="ms-2 text-sm text-soft">مخفي</span>}</>}><AdminForm action={saveAnnouncement}><Fields a={a} /></AdminForm><DeleteButton action={deleteAnnouncement} id={a.id} what={a.title} /></Editable>)}<h2 className="mt-10 mb-4 text-xl font-bold">إعلان جديد</h2><AdminForm action={saveAnnouncement} submit="إضافة الإعلان" resetOnOk><Fields /></AdminForm></div></>;
}
