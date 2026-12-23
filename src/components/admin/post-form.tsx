"use client";
import { savePost } from "@/app/admin/actions";
import { RichText } from "./editor";
import { AdminForm, Field } from "./form";
import { ImagesField, UrlField } from "./upload";

export type PostValues = { id?: number; title: string; slug: string; categoryId: number | ""; author: string; excerpt: string; body: string; coverUrl: string; videoUrl: string; audioUrl: string; documentUrl: string; status: "draft" | "published"; publishedAt: string; tags: string; images: { url: string; caption: string }[] };

export function PostForm({ post: p, categories, tags, canPublish }: { post: PostValues; categories: { id: number; name: string }[]; tags: string[]; canPublish: boolean }) {
  return (
    <AdminForm action={savePost} buttons={(busy) => (
      <>
        {canPublish && <button name="intent" value="publish" className="btn" disabled={busy}>{busy ? "جارٍ الحفظ…" : p.status === "published" ? "حفظ ونشر التعديلات" : "نشر"}</button>}
        <button name="intent" value="draft" className="btn btn-quiet" disabled={busy}>{p.status === "published" ? "تحويل إلى مسودة" : "حفظ مسودة"}</button>
      </>
    )}>
      {p.id && <input type="hidden" name="id" value={p.id} />}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-5">
          <Field name="title" label="العنوان" defaultValue={p.title} required maxLength={400} />
          <RichText name="body" label="النص" initial={p.body} />
          <Field name="excerpt" label="الملخص" as="textarea" rows={3} defaultValue={p.excerpt} hint="يظهر في القوائم ونتائج البحث. يُؤخذ من مطلع النص إذا تُرك فارغاً." />
          <ImagesField initial={p.images} />
        </div>
        <div className="space-y-5">
          <Field name="categoryId" label="القسم" as="select" defaultValue={p.categoryId}><option value="">اختر</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Field>
          <Field name="author" label="الكاتب أو المحاضر" defaultValue={p.author} />
          <Field name="publishedAt" label="تاريخ النشر" type="datetime-local" defaultValue={p.publishedAt} hint="بتوقيت نواكشوط. التاريخ المستقبلي يجدول النشر." />
          <Field name="tags" label="الوسوم" defaultValue={p.tags} hint={`افصل بينها بفاصلة. منها: ${tags.slice(0, 5).join("، ")}`} />
          <UrlField name="coverUrl" label="الصورة الرئيسية" defaultValue={p.coverUrl} accept="image/*" preview />
          <Field name="videoUrl" label="رابط يوتيوب" dir="ltr" defaultValue={p.videoUrl} />
          <UrlField name="audioUrl" label="التسجيل الصوتي" defaultValue={p.audioUrl} accept="audio/mpeg" hint="ملف MP3 أو رابط خارجي" />
          <UrlField name="documentUrl" label="الوثيقة" defaultValue={p.documentUrl} accept="application/pdf" hint="ملف PDF أو رابط Google Drive" />
          <Field name="slug" label="الرابط المختصر" dir="ltr" defaultValue={p.slug} hint="يُولّد من العنوان إذا تُرك فارغاً." />
        </div>
      </div>
    </AdminForm>
  );
}
