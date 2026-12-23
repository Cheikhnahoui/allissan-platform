import { and, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { Notice, Status, Title } from "@/components/admin/ui";
import { categories, db, lexicon, media, messages, posts } from "@/db";
import { countItems, formatDate } from "@/lib/arabic";
import { can, requireUser } from "@/lib/auth";
import { categoryCounts, getCategories } from "@/lib/queries";

export default async function Page({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser(), editor = can(user, "editor");
  const [cats, counts, recent, drafts, files, words, inbox] = await Promise.all([
    getCategories(), categoryCounts(),
    db.select({ id: posts.id, title: posts.title, status: posts.status, publishedAt: posts.publishedAt, updatedAt: posts.updatedAt, category: categories.name }).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).where(editor ? undefined : and(eq(posts.createdBy, user.id), eq(posts.status, "draft"))).orderBy(desc(posts.updatedAt), desc(posts.publishedAt)).limit(8),
    db.$count(posts, eq(posts.status, "draft")), db.$count(media), db.$count(lexicon), editor ? db.select().from(messages).where(eq(messages.read, false)).orderBy(desc(messages.id)).limit(4) : [],
  ]);
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  return (
    <>
      <Title actions={<Link href="/admin/posts/new" className="btn">مادة جديدة</Link>}>أهلاً، {user.name}</Title>
      {(await searchParams).denied && <Notice bad>هذه الصفحة خارج صلاحيات حسابك.</Notice>}
      <dl className="mb-10 grid grid-cols-2 gap-px bg-line md:grid-cols-4">
        {[["مادة منشورة", total, "/admin/posts?status=published"], ["مسودة", drafts, "/admin/posts?status=draft"], ["ملف وسائط", files, "/admin/media"], ["مدخل في المعجم", words, "/admin/lexicon"]].map(([l, n, h]) => <div key={l as string} className="flex flex-col-reverse bg-white p-5"><dt>{h === "/admin/lexicon" && !editor ? l : <Link href={h as string} className="link">{l}</Link>}</dt><dd className="text-4xl font-bold text-leaf">{n}</dd></div>)}
      </dl>
      <div className="grid grid-cols-1 gap-12 xl:grid-cols-[1.6fr_1fr]">
        <section><h2 className="mb-3 text-xl font-bold">{editor ? "آخر ما عُدّل" : "مسوداتي"}</h2>{recent.length === 0 && <p className="text-soft">لا مسودات. ابدأ من «مادة جديدة».</p>}<ul>{recent.map((p) => <li key={p.id} className="flex items-center gap-4 border-t border-line py-3"><Link href={`/admin/posts/${p.id}`} className="min-w-0 grow truncate font-semibold hover:text-leaf">{p.title}</Link><span className="hidden text-sm text-soft sm:inline">{p.category}</span><Status status={p.status} date={p.publishedAt} /></li>)}</ul></section>
        <div className="space-y-10">
          {inbox.length > 0 && <section><h2 className="mb-3 text-xl font-bold">رسائل غير مقروءة</h2><ul>{inbox.map((m) => <li key={m.id} className="border-t border-line py-3"><Link href="/admin/messages" className="font-semibold hover:text-leaf">{m.subject || m.body.slice(0, 60)}</Link><p className="text-sm text-soft">{m.name}، {formatDate(m.createdAt)}</p></li>)}</ul></section>}
          <section><h2 className="mb-3 text-xl font-bold">الأقسام</h2><ul>{cats.map((c) => <li key={c.id} className="flex justify-between border-t border-line py-2"><Link href={`/admin/posts?category=${c.id}`} className="hover:text-leaf">{c.name}</Link><span className="text-soft">{countItems(counts.get(c.slug) ?? 0)}</span></li>)}</ul></section>
        </div>
      </div>
    </>
  );
}
