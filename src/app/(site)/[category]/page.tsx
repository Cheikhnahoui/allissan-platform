import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryListing, type Search } from "@/components/site/listing";
import { getCategory } from "@/lib/queries";

type Props = { params: Promise<{ category: string }>; searchParams: Search };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = await getCategory(decodeURIComponent(category));
  if (!c) notFound();
  return { title: c.name, description: c.description, alternates: { canonical: `/${c.slug}` } };
}
export default async function Page({ params, searchParams }: Props) {
  return <CategoryListing slug={decodeURIComponent((await params).category)} searchParams={searchParams} />;
}
