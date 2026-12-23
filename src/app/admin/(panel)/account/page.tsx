import type { Metadata } from "next";
import { AdminForm, Field } from "@/components/admin/form";
import { Title } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { changePassword } from "../../actions";
export const metadata: Metadata = { title: "حسابي" };
export default async function Page() {
  const u = await requireUser();
  return <><Title>حسابي</Title><p className="mb-8">{u.name}، <bdi>{u.email}</bdi></p><div className="max-w-md"><h2 className="mb-4 text-xl font-bold">تغيير كلمة المرور</h2><AdminForm action={changePassword} submit="تغيير كلمة المرور" resetOnOk><Field name="current" label="كلمة المرور الحالية" type="password" dir="ltr" autoComplete="current-password" /><Field name="next" label="كلمة المرور الجديدة" type="password" dir="ltr" autoComplete="new-password" hint="عشرة أحرف على الأقل" /></AdminForm></div></>;
}
