export const SESSION_COOKIE = "allissan_session";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, "");
export const PAGE_SIZE = 18;

export const SECTIONS = {
  activities: { path: "/activities", name: "النشاطات", description: "أخبار المجلس ومحاضراته وندواته وفعالياته" },
  writings: { path: "/writings", name: "الكتابات", description: "مقالات وأبحاث ومعالجات لغوية" },
  language: { path: "/language", name: "لغتنا", description: "العربية في إفريقيا والعالم، والعلم والمصطلح والحرف" },
  media: { path: "/multimedia", name: "الوسائط الإعلامية", description: "مرئيات وتسجيلات وصور" },
} as const;
export type SectionKey = keyof typeof SECTIONS;

export const COUNCIL_PAGES = [
  { slug: "mission", name: "رسالتنا" }, { slug: "about", name: "التعريف بالمجلس" }, { slug: "texts", name: "النصوص" },
  { slug: "committees", name: "لجان العمل" }, { slug: "bodies", name: "هيئات المجلس" },
];
