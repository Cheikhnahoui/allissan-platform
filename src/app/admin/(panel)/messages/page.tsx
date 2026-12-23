import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/form";
import { Title } from "@/components/admin/ui";
import { db, messages } from "@/db";
import { formatDate } from "@/lib/arabic";
import { requireUser } from "@/lib/auth";
import { deleteMessage, toggleMessage } from "../../actions";
export const metadata: Metadata = { title: "الرسائل" };
export default async function Page() {
  await requireUser("editor");
  const rows = await db.select().from(messages).orderBy(messages.read, desc(messages.id)).limit(200);
  return (
    <><Title>الرسائل</Title>
      {rows.length === 0 && <p className="text-soft">لا رسائل. يصل هنا ما يُرسل من صفحة «اتصل بنا».</p>}
      <div className="max-w-4xl">{rows.map((m) => (
        <article key={m.id} className={`border-t border-line py-5 ${m.read ? "" : "border-s-4 border-s-sun ps-4"}`}>
          <h2 className="text-lg font-bold">{m.subject || "بلا موضوع"}</h2><p className="text-sm text-soft">{m.name} <a dir="ltr" className="link" href={`mailto:${m.email}`}>{m.email}</a> {formatDate(m.createdAt)}</p>
          <p className="mt-3 break-words whitespace-pre-wrap">{m.body}</p>
          <div className="mt-2 flex items-center gap-2"><a className="btn" href={`mailto:${m.email}?subject=${encodeURIComponent(`رد: ${m.subject || "رسالتك إلى مجلس اللسان العربي"}`)}`}>رد بالبريد</a><form action={toggleMessage}><input type="hidden" name="id" value={m.id} /><button className="btn btn-quiet">{m.read ? "تعليم كغير مقروءة" : "تعليم كمقروءة"}</button></form><DeleteButton action={deleteMessage} id={m.id} what={`رسالة ${m.name}`} /></div>
        </article>))}</div></>
  );
}
