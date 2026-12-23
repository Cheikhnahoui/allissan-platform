/** أدوات النص العربي: التطبيع للبحث، والتواريخ، والمقتطفات */

const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200B-\u200F\u202A-\u202E\uFEFF]/g;

export const stripMarks = (s: string) => s.replace(MARKS, "");

/** يوحّد الهمزات والياء والتاء المربوطة ويحذف التشكيل ليطابق البحثُ مختلف صور الكتابة */
export function normalizeArabic(s: string): string {
  return stripMarks(s)
    .toLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", "#39": "'", "#039": "'" };

export function htmlToText(html: string): string {
  return html
    .replace(/<(br|\/p|\/li|\/h\d|\/tr|\/div)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|nbsp|#0?39);/g, (_, e: string) => ENTITIES[e] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function excerptOf(html: string, max = 220): string {
  const t = htmlToText(html);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

export function slugify(s: string): string {
  return stripMarks(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
}

const TZ = "Africa/Nouakchott";
const LONG = new Intl.DateTimeFormat("ar-EG-u-nu-latn-ca-gregory", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });
const HIJRI = new Intl.DateTimeFormat("ar-SA-u-nu-latn-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });

export const formatDate = (d: Date) => LONG.format(d);
export const formatHijri = (d: Date) => HIJRI.format(d);

export function readingMinutes(html: string): number {
  return Math.max(1, Math.round(htmlToText(html).split(" ").length / 180));
}

/** العدد مع معدوده وفق قواعد العربية: مادة واحدة، مادتان، 3 مواد، 11 مادة */
export function countNoun(n: number, [one, two, few, many]: [string, string, string, string]): string {
  if (n === 0) return `لا ${few}`;
  if (n === 1) return one;
  if (n === 2) return two;
  const r = n % 100;
  return r >= 3 && r <= 10 ? `${n} ${few}` : `${n} ${many}`;
}
export const countItems = (n: number) => countNoun(n, ["مادة واحدة", "مادتان", "مواد", "مادة"]);

/** يستخرج معرّف يوتيوب من أي صيغة رابط */
export function youtubeId(url: string): string | null {
  return url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1] ?? null;
}
