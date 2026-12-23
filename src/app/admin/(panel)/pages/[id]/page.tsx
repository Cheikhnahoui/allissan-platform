import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RichText } from "@/components/admin/editor";
import { AdminForm, Check, Field } from "@/components/admin/form";
import { Title } from "@/components/admin/ui";
import { db, pages } from "@/db";
import { requireUser } from "@/lib/auth";
import { savePage } from "../../../actions";
export const metadata: Metadata = { title: "تعديل صفحة" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("editor");
  const id = Number((await params).id);
  const [p] = Number.isInteger(id) && id < 2 ** 31 ? await db.select().from(pages).where(eq(pages.id, id)) : [];
  if (!p) notFound();
  return <><Title>{p.title}</Title><div className="max-w-4xl"><AdminForm action={savePage}><input type="hidden" name="id" value={p.id} /><Field name="title" label="العنوان" defaultValue={p.title} /><RichText name="body" label="النص" initial={p.body} /><Check name="published" label="منشورة في الموقع" defaultChecked={p.status === "published"} /></AdminForm></div></>;
}
