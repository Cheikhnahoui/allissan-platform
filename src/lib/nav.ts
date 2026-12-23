import "server-only";
import { COUNCIL_PAGES, SECTIONS, type SectionKey } from "./constants";
import { getCategories } from "./queries";

export type NavItem = { name: string; href: string; children?: { name: string; href: string }[] };

/** القائمة تُبنى من تصنيفات قاعدة البيانات، فيظهر فيها كل تصنيف يضيفه المدير */
export async function getNav(): Promise<NavItem[]> {
  const cats = await getCategories();
  const section = (key: SectionKey): NavItem => ({
    name: SECTIONS[key].name, href: SECTIONS[key].path, children: cats.filter((c) => c.section === key).map((c) => ({ name: c.name, href: `/${c.slug}` })),
  });
  return [
    { name: "المجلس", href: "/council", children: COUNCIL_PAGES.map((p) => ({ name: p.name, href: `/council/${p.slug}` })) },
    section("activities"), section("writings"), section("language"), section("media"),
    { name: "المكتبة", href: "/library", children: [{ name: "الكتب والوثائق", href: "/library" }, { name: "مجلة اللسان", href: "/magazine" }, { name: "مواقع ذات صلة", href: "/links" }] },
    { name: "المعجم", href: "/lexicon" },
    { name: "اتصل بنا", href: "/contact" },
  ];
}
