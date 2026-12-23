import type { Metadata } from "next";
import { PostForm } from "@/components/admin/post-form";
import { Title } from "@/components/admin/ui";
import { can, requireUser } from "@/lib/auth";
import { getCategories, listTags } from "@/lib/queries";
export const metadata: Metadata = { title: "مادة جديدة" };
export default async function Page() {
  const user = await requireUser();
  const [cats, tags] = await Promise.all([getCategories(), listTags()]);
  return <><Title>مادة جديدة</Title><PostForm canPublish={can(user, "editor")} categories={cats} tags={tags.map((t) => t.name)} post={{ title: "", slug: "", categoryId: "", author: "", excerpt: "", body: "", coverUrl: "", videoUrl: "", audioUrl: "", documentUrl: "", status: "draft", publishedAt: new Date().toISOString().slice(0, 16), tags: "", images: [] }} /></>;
}
