import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { AdminForm, Check, DeleteButton, Field } from "@/components/admin/form";
import { Editable, Title } from "@/components/admin/ui";
import { db, users } from "@/db";
import { requireUser } from "@/lib/auth";
import { deleteUser, saveUser } from "../../actions";
export const metadata: Metadata = { title: "المستخدمون" };
const ROLE = { admin: "مدير", editor: "محرر", author: "كاتب" };
type U = Pick<typeof users.$inferSelect, "id" | "name" | "email" | "role" | "active">;
function Fields({ u }: { u?: U }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {u && <input type="hidden" name="id" value={u.id} />}
      <Field name="name" label="الاسم" defaultValue={u?.name} autoComplete="off" /><Field name="email" label="البريد الإلكتروني" type="email" dir="ltr" defaultValue={u?.email} autoComplete="off" />
      <Field name="role" label="الصلاحية" as="select" defaultValue={u?.role ?? "author"}>{Object.entries(ROLE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Field>
      <Field name="password" label={u ? "كلمة مرور جديدة" : "كلمة المرور"} type="password" dir="ltr" autoComplete="new-password" hint={u ? "اتركها فارغة للإبقاء على الحالية" : "عشرة أحرف على الأقل"} /><Check name="active" label="الحساب مفعّل" defaultChecked={u?.active ?? true} />
    </div>
  );
}
export default async function Page() {
  const me = await requireUser("admin");
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, active: users.active }).from(users).orderBy(asc(users.id));
  return (
    <><Title>المستخدمون</Title><div className="max-w-4xl">
      <dl className="mb-8 space-y-1 bg-mist p-5"><div><dt className="inline font-bold">مدير: </dt><dd className="inline">كل الصلاحيات، ومنها المستخدمون وبيانات الموقع والنسخ الاحتياطي.</dd></div><div><dt className="inline font-bold">محرر: </dt><dd className="inline">يضيف كل المحتوى ويعدله وينشره ويحذفه.</dd></div><div><dt className="inline font-bold">كاتب: </dt><dd className="inline">يكتب مسودات ويعدل مسوداته، وينشرها محرر.</dd></div></dl>
      {rows.map((u) => <Editable key={u.id} summary={<><b>{u.name}</b> <span className="text-sm text-soft">{ROLE[u.role]}، <bdi>{u.email}</bdi>{!u.active && "، معطّل"}</span></>}><AdminForm action={saveUser}><Fields u={u} /></AdminForm>{u.id !== me.id && <DeleteButton action={deleteUser} id={u.id} what={u.name} />}</Editable>)}
      <h2 className="mt-10 mb-4 text-xl font-bold">مستخدم جديد</h2><AdminForm action={saveUser} submit="إضافة المستخدم" resetOnOk><Fields /></AdminForm></div></>
  );
}
