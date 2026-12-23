import type { Metadata } from "next";
import { AdminForm, Field } from "@/components/admin/form";
import { Title } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/queries";
import { saveSettings } from "../../actions";
export const metadata: Metadata = { title: "بيانات الموقع" };
export default async function Page() {
  await requireUser("admin");
  const s = await getSettings();
  return (
    <><Title actions={<a className="btn btn-quiet" href="/admin/api/backup" download>تنزيل نسخة احتياطية</a>}>بيانات الموقع</Title>
      <div className="max-w-4xl"><AdminForm action={saveSettings}><div className="grid gap-5 sm:grid-cols-2">
        <Field name="siteName" label="اسم الموقع" defaultValue={s.siteName} /><Field name="shortName" label="الاسم المختصر" defaultValue={s.shortName} /><Field className="sm:col-span-2" name="tagline" label="العبارة التعريفية" defaultValue={s.tagline} />
        <Field className="sm:col-span-2" name="intro" label="التعريف في الصفحة الرئيسية" as="textarea" rows={4} defaultValue={s.intro} /><Field name="mission" label="رسالتنا" as="textarea" rows={3} defaultValue={s.mission} /><Field name="vision" label="رؤيتنا" as="textarea" rows={3} defaultValue={s.vision} />
        <Field name="address" label="العنوان" defaultValue={s.address} /><Field name="postbox" label="صندوق البريد" defaultValue={s.postbox} /><Field name="phones" label="الهواتف" dir="ltr" defaultValue={s.phones} hint="افصل بينها بعلامة /" /><Field name="emails" label="البريد الإلكتروني" dir="ltr" defaultValue={s.emails} hint="افصل بينها بعلامة /" />
        <Field name="facebook" label="فيسبوك" dir="ltr" defaultValue={s.facebook} /><Field name="youtube" label="يوتيوب" dir="ltr" defaultValue={s.youtube} /></div></AdminForm></div></>
  );
}
