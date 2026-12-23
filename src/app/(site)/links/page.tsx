import type { Metadata } from "next";
import { PageHead } from "@/components/site/ui";
import { getPage } from "@/lib/queries";
export const revalidate = 3600;
export const metadata: Metadata = { title: "مواقع ذات صلة", description: "مجامع اللغة العربية وهيئاتها", alternates: { canonical: "/links" } };
export default async function Page() {
  const p = await getPage("links");
  const items = [...(p?.body ?? "").matchAll(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/gs)].map((m) => ({ url: m[1].replace(/&amp;/g, "&"), name: m[2].replace(/<[^>]+>/g, "").replace(/&quot;/g, '"') }));
  return (
    <>
      <PageHead title="مواقع ذات صلة" crumbs={[{ name: "مواقع ذات صلة" }]}>مجامع اللغة العربية وهيئات خدمتها</PageHead>
      <ul className="wrap grid gap-x-12 py-12 md:grid-cols-2 lg:py-16">
        {items.map((l) => <li key={l.url} className="border-b border-line"><a href={l.url} target="_blank" rel="noopener noreferrer" className="group block py-5"><span className="font-serif text-xl font-bold group-hover:text-leaf">{l.name}</span><span dir="ltr" className="block text-end text-sm text-soft">{new URL(l.url).hostname.replace(/^www\./, "")}</span></a></li>)}
      </ul>
    </>
  );
}
