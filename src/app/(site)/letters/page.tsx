import type { Metadata } from "next";
import { LetterGallery } from "@/components/site/letters";
import { PageHead, Row, SectionHead } from "@/components/site/ui";
import { listPosts } from "@/lib/queries";
export const revalidate = 3600;
export const metadata: Metadata = { title: "معرض الحرف", description: "الحروف العربية في مواضعها الأربعة وبثلاثة خطوط", alternates: { canonical: "/letters" } };

export default async function Page() {
  const [own, tagged] = await Promise.all([listPosts({ category: "letters", limit: 30 }), listPosts({ tag: "الحرف-والخط-العربي", limit: 12 })]);
  const items = [...own, ...tagged.filter((t) => !own.some((o) => o.id === t.id))];
  return (
    <>
      <PageHead title="معرض الحرف" crumbs={[{ name: "لغتنا", href: "/language" }, { name: "معرض الحرف" }]}>اختر حرفاً لترى صوره في أول الكلمة ووسطها وآخرها، بخطوط مختلفة.</PageHead>
      <LetterGallery />
      {items.length > 0 && <section className="bg-mist py-14 lg:py-20"><div className="wrap"><SectionHead title="عن الحرف والخط في أرشيف المجلس" /><div className="max-w-4xl">{items.map((p) => <Row key={p.id} post={p} showCategory />)}</div></div></section>}
    </>
  );
}
