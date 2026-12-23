import { and, count, desc, ilike, like } from "drizzle-orm";
import { FileText, Music } from "lucide-react";
import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/form";
import { CopyButton, MediaUploader } from "@/components/admin/upload";
import { Title } from "@/components/admin/ui";
import { one, pageNo, qs, type Search } from "@/components/site/listing";
import { Pagination } from "@/components/site/ui";
import { db, media } from "@/db";
import { can, requireUser } from "@/lib/auth";
import { escapeLike } from "@/lib/queries";
import { deleteMedia } from "../../actions";
export const metadata: Metadata = { title: "الوسائط" };
const SIZE = 30;
export default async function Page({ searchParams }: { searchParams: Search }) {
  const user = await requireUser(), sp = await searchParams, q = one(sp.q).slice(0, 80), type = one(sp.type), page = pageNo(sp.page);
  const where = and(q ? ilike(media.filename, `%${escapeLike(q)}%`) : undefined, ["image", "audio", "application"].includes(type) ? like(media.mime, `${type}/%`) : undefined);
  const [rows, [{ n }]] = await Promise.all([db.select().from(media).where(where).orderBy(desc(media.id)).limit(SIZE).offset((page - 1) * SIZE), db.select({ n: count() }).from(media).where(where)]);
  return (
    <>
      <Title actions={<MediaUploader />}>الوسائط</Title>
      <form role="search" className="mb-6 flex flex-wrap items-end gap-3"><label className="grow sm:max-w-sm"><span className="mb-1 block text-sm font-semibold">اسم الملف</span><input name="q" type="search" defaultValue={q} className="field" /></label><label><span className="mb-1 block text-sm font-semibold">النوع</span><select name="type" defaultValue={type} className="field min-w-28"><option value="">الكل</option><option value="image">صور</option><option value="application">وثائق</option><option value="audio">صوتيات</option></select></label><button className="btn">تصفية</button></form>
      <p className="mb-4 text-soft">{n} ملف</p>
      <ul className="grid grid-cols-2 gap-5 md:grid-cols-4 xl:grid-cols-6">{rows.map((m) => (
        <li key={m.id}><a href={m.url} target="_blank" className="grid aspect-square place-items-center overflow-hidden rounded-[3px] bg-mist">{m.mime.startsWith("image/") ? <img src={m.url} alt={m.filename} loading="lazy" className="size-full object-cover" /> : m.mime.startsWith("audio/") ? <Music size={40} aria-label="ملف صوتي" /> : <FileText size={40} aria-label="وثيقة" />}</a>
          <p className="mt-1 truncate text-sm" dir="auto" title={m.filename}>{m.filename}</p><p className="text-sm text-soft">{Math.max(1, Math.round(m.size / 1024))} ك.ب</p>
          <div className="flex justify-between text-sm"><CopyButton text={m.url} />{can(user, "editor") && <DeleteButton action={deleteMedia} id={m.id} what={m.filename} />}</div></li>
      ))}</ul>
      <Pagination page={page} total={n} size={SIZE} href={(x) => qs("/admin/media", { q, type, page: x })} />
    </>
  );
}
