import type { Metadata } from "next";
import { asc, count, eq } from "drizzle-orm";
import { AdminForm, DeleteButton, Field } from "@/components/admin/form";
import { Editable, Title } from "@/components/admin/ui";
import { db, postTags, tags } from "@/db";
import { countItems } from "@/lib/arabic";
import { requireUser } from "@/lib/auth";
import { categoryCounts, getCategories, type Category } from "@/lib/queries";
import { deleteCategory, deleteTag, saveCategory, saveTag } from "../../actions";
export const metadata: Metadata = { title: "الأقسام والوسوم" };
const SECTION = { activities: "النشاطات", writings: "الكتابات", language: "لغتنا", media: "الوسائط الإعلامية", library: "المكتبة", lexicon: "المعجم" };
const KIND = { text: "نصوص", video: "مرئيات", audio: "صوتيات", gallery: "صور", document: "وثائق" };
function Fields({ c }: { c?: Category }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field name="name" label="الاسم" defaultValue={c?.name} /><Field name="slug" label="الرابط" dir="ltr" defaultValue={c?.slug} hint="حروف لاتينية صغيرة، مثل: poetry" />
      <Field name="section" label="يظهر ضمن" as="select" defaultValue={c?.section ?? "activities"}>{Object.entries(SECTION).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Field>
      <Field name="kind" label="نوع المحتوى" as="select" defaultValue={c?.kind ?? "text"}>{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Field>
      <Field name="description" label="الوصف" defaultValue={c?.description} /><Field name="sort" label="الترتيب" type="number" min={0} defaultValue={c?.sort ?? 50} />
    </div>
  );
}
export default async function Page() {
  await requireUser("editor");
  const [cats, counts, allTags] = await Promise.all([getCategories(), categoryCounts(), db.select({ id: tags.id, name: tags.name, n: count(postTags.postId) }).from(tags).leftJoin(postTags, eq(postTags.tagId, tags.id)).groupBy(tags.id).orderBy(asc(tags.name))]);
  return (
    <>
      <Title>الأقسام والوسوم</Title>
      <div className="grid grid-cols-1 gap-14 xl:grid-cols-[1.4fr_1fr]">
        <section><h2 className="mb-3 text-xl font-bold">الأقسام</h2>
          {cats.map((c) => <Editable key={c.id} summary={<><b>{c.name}</b> <span className="text-sm text-soft">{SECTION[c.section]}، {countItems(counts.get(c.slug) ?? 0)}</span></>}><AdminForm action={saveCategory}><Fields c={c} /></AdminForm><div className="mt-3"><DeleteButton action={deleteCategory} id={c.id} what={c.name} label="حذف القسم" /></div></Editable>)}
          <h3 className="mt-10 mb-3 text-lg font-bold">قسم جديد</h3><AdminForm action={saveCategory} submit="إضافة القسم" resetOnOk><Fields /></AdminForm>
        </section>
        <section><h2 className="mb-3 text-xl font-bold">الوسوم</h2>
          <AdminForm action={saveTag} submit="إضافة وسم" resetOnOk><Field name="name" label="وسم جديد" /></AdminForm>
          <div className="mt-6">{allTags.map((t) => <Editable key={t.id} summary={<>{t.name} <span className="text-sm text-soft">{countItems(t.n)}</span></>}><AdminForm action={saveTag}><input type="hidden" name="id" value={t.id} /><Field name="name" label="الاسم" defaultValue={t.name} /></AdminForm><DeleteButton action={deleteTag} id={t.id} what={t.name} /></Editable>)}</div>
        </section>
      </div>
    </>
  );
}
