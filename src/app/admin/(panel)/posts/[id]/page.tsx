import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DeleteButton } from "@/components/admin/form";
import { PostForm } from "@/components/admin/post-form";
import { Notice, Title } from "@/components/admin/ui";
import { categories, db, postImages, posts, postTags, tags } from "@/db";
import { can, requireUser } from "@/lib/auth";
import { getCategories, listTags, postHref } from "@/lib/queries";
import { deletePost } from "../../../actions";
export const metadata: Metadata = { title: "تعديل مادة" };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser(), id = Number((await params).id);
  if (!Number.isInteger(id) || id > 2 ** 31 - 1) notFound();
  const [row] = await db.select({ post: posts, category: categories.slug }).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId)).where(eq(posts.id, id));
  if (!row) notFound();
  const p = row.post;
  if (!can(user, "editor") && (p.createdBy !== user.id || p.status === "published")) redirect("/admin?denied=1");
  const [cats, all, images, mine] = await Promise.all([getCategories(), listTags(), db.select().from(postImages).where(eq(postImages.postId, id)).orderBy(asc(postImages.sort)), db.select({ name: tags.name }).from(postTags).innerJoin(tags, eq(tags.id, postTags.tagId)).where(eq(postTags.postId, id))]);
  return (
    <>
      <Title actions={<>{p.status === "published" && <Link className="btn btn-quiet" target="_blank" href={postHref({ category: row.category, slug: p.slug })}>عرض في الموقع</Link>}<DeleteButton action={deletePost} id={id} what={p.title} /></>}>تعديل مادة</Title>
      {(await searchParams).saved && <Notice>أُضيفت المادة.</Notice>}
      <PostForm canPublish={can(user, "editor")} categories={cats} tags={all.map((t) => t.name)} post={{ ...p, publishedAt: p.publishedAt.toISOString().slice(0, 16), tags: mine.map((t) => t.name).join("، "), images }} />
    </>
  );
}
