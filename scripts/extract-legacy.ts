/**
 * المرحلة 1 من النقل: يقرأ صفحات الموقع القديم المحفوظة (HTML) ويكتب content/legacy.json وcontent/media-sources.json
 *   npx tsx scripts/extract-legacy.ts <مجلد الصفحات>
 * لا يُنشئ أي نص: كل قيمة إما منقولة من الصفحة أو من جداول التصنيف المعلنة أدناه.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as cheerio from "cheerio";
import { cleanHtml } from "../src/lib/sanitize";
import { htmlToText, normalizeArabic, youtubeId } from "../src/lib/arabic";
import { ALIASES, AUTHORS, classify, PAGE_IDS, tagsFor, TERM_TO_CATEGORY } from "./legacy-rules";

const dir = process.argv[2];
if (!dir) throw new Error("حدّد مجلد الصفحات المحفوظة");
const ORIGIN = "https://allissan.org";

const termOf = new Map<number, string[]>();
for (const f of readdirSync(dir).filter((f) => f.startsWith("taxonomy_term_"))) {
  const term = f.match(/term_(\d+)/)![1];
  for (const m of readFileSync(join(dir, f), "utf8").matchAll(/id="node-(\d+)"/g)) {
    const id = Number(m[1]);
    const list = termOf.get(id) ?? [];
    if (!list.includes(term)) termOf.set(id, [...list, term]);
  }
}

/** رابط الملف الأصلي بدل النسخ المصغّرة التي يولّدها دروبال */
const mediaSources = new Map<string, string>();
function media(src: string, id: number): string {
  const u = new URL(src, ORIGIN);
  const path = decodeURIComponent(u.pathname).replace(/\/styles\/[^/]+\/public\//, "/");
  const key = u.hostname.endsWith("allissan.org") ? path : u.href;
  if (!mediaSources.has(key)) {
    const n = [...mediaSources.values()].filter((v) => v.startsWith(`${id}-`)).length + 1;
    const ext = path.match(/\.(pdf|docx?|mp3|gif)$/i)?.[1].toLowerCase() ?? "webp";
    mediaSources.set(key, `${id}-${n}.${ext}`);
  }
  return `/media/legacy/${mediaSources.get(key)}`;
}
const isLocalFile = (u: string) => /^(https?:\/\/(www\.)?allissan\.org)?\/sites\/default\/files\//.test(u);

function bodyHtml($: cheerio.CheerioAPI, el: cheerio.Cheerio<any>, id: number, title: string): string {
  el.find("script,style,.sharethis-buttons").remove();
  el.find("img").each((_, img) => {
    const src = $(img).attr("src") ?? "";
    if (isLocalFile(src)) $(img).attr("src", media(src, id)).removeAttr("style").removeAttr("width").removeAttr("height");
    else $(img).remove();
  });
  el.find("a").each((_, a) => {
    const href = ($(a).attr("href") ?? "").trim();
    if (!href) $(a).replaceWith($(a).contents());
    else if (isLocalFile(href)) $(a).attr("href", media(href, id));
    else $(a).attr("href", href.replace(/^https?:\/\/(www\.)?allissan\.org(?=\/)/, ""));
  });
  let html = cleanHtml((el.html() ?? "").replace(/<\/?(div|span|font|o:p)[^>]*>/gi, " "));
  html = html.replace(/&nbsp;|\u00a0/g, " ").replace(/<(p|strong|em|h\d|li)>(\s|<br \/>)*<\/\1>/g, "").replace(/<(strong|em)>\s*<\/\1>/g, "");
  // فقرة قصيرة كلها بالخط الغليظ = عنوان فرعي؛ يتغير الوسم ولا يتغير النص
  html = html.replace(/<p>\s*<strong>([^<]{3,90})<\/strong>\s*:?\s*<\/p>/g, (all, t: string) => (/[.،؛]\s*$/.test(t) ? all : `<h3>${t.trim()}</h3>`));
  const first = html.match(/^\s*<(p|h3)>(.*?)<\/\1>/s);
  if (first && !/<(a|img)\b/.test(first[2]) && first[0].trim().length < html.trim().length && normalizeArabic(htmlToText(first[2])) === normalizeArabic(title)) html = html.replace(first[0], "");
  return html.replace(/[ \t]{2,}/g, " ").replace(/\s*\n\s*/g, "\n").trim();
}

/** في النظام الأساسي: أسطر «الفصل…» و«المادة…» عناوين */
const headings = (h: string) => h
  .replace(/<(p|h3)>\s*(?:<strong>)?\s*(الفصل [^<]{3,90}?)\s*(?:<\/strong>)?\s*<\/\1>/g, "<h2>$2</h2>")
  .replace(/<p>\s*(?:<strong>)?\s*(المادة [^<]{3,80}?)\s*(?:<\/strong>)?\s*<\/p>/g, "<h3>$1</h3>");

const posts: unknown[] = [], pages: Record<string, { title: string; body: string }> = {}, report: Record<string, number> = {};
const files = readdirSync(dir).filter((f) => /^node_\d+\.html$/.test(f)).map((f) => Number(f.match(/\d+/)![0])).sort((a, b) => a - b);

for (const id of files) {
  const $ = cheerio.load(readFileSync(join(dir, `node_${id}.html`), "utf8"));
  const node = $(`#node-${id}`);
  const title = $("#title h1").first().text().replace(/\s+/g, " ").trim().replace(/^l(?=[\u0600-\u06ff])/, "");
  const dm = node.find(".date").first().text().match(/(\d\d)\/(\d\d)\/(\d{4}) - (\d\d):(\d\d)/);
  if (!dm) { console.warn("بلا تاريخ:", id, title); continue; }
  const publishedAt = `${dm[3]}-${dm[1]}-${dm[2]}T${dm[4]}:${dm[5]}:00Z`;
  const bodyEl = node.find(".field-name-body .field-item").first();
  const body = bodyEl.length ? bodyHtml($, bodyEl, id, title) : "";

  if (id in PAGE_IDS) { if (PAGE_IDS[id]) pages[PAGE_IDS[id]] = { title, body: headings(body) }; continue; }

  const srcs = (sel: string) => node.find(`${sel} a[href], ${sel} img`).toArray()
    .map((e) => $(e).attr("href") ?? $(e).attr("src") ?? "").filter(isLocalFile).map((s) => media(s, id));
  const cover = srcs(".field-name-field-image")[0] ?? "";
  const images = [...new Set([...srcs(".field-name-field-imgs"), ...srcs(".field-name-field-v56e"), ...srcs(".field-name-field-imasdf4")])];
  const yt = youtubeId(node.find(".field-name-field-video iframe").attr("src") ?? "");
  const documentUrl = body.match(/href="(https:\/\/(?:drive|docs)\.google\.com\/[^"]+)"/)?.[1]?.replace(/&amp;/g, "&") ?? "";
  const terms = termOf.get(id) ?? [];
  const legacyCategories = terms.map((t) => TERM_TO_CATEGORY[t]).filter(Boolean);
  const category = classify(id, title, legacyCategories, !!yt);
  const empty = !body && !cover && !images.length && !yt;
  const status = id in ALIASES || empty ? "draft" : "published";
  const audioUrl = category === "audio" ? body.match(/href="(https?:[^"]+)"/)?.[1] ?? "" : "";
  report[`${category}/${status}`] = (report[`${category}/${status}`] ?? 0) + 1;
  posts.push({
    legacyId: id, category, legacyCategories, title, author: AUTHORS[id] ?? "", publishedAt, status, body,
    cover: cover || images[0] || body.match(/<img src="([^"]+)"/)?.[1] || (yt ? media(`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, id) : ""),
    images, videoUrl: yt ? `https://www.youtube.com/watch?v=${yt}` : "", audioUrl, documentUrl, tags: tagsFor(title),
  });
}

writeFileSync("content/legacy.json", JSON.stringify({ extractedFrom: ORIGIN, pages, posts }, null, 1));
writeFileSync("content/media-sources.json", JSON.stringify(Object.fromEntries(mediaSources), null, 1));
console.log({ posts: posts.length, pages: Object.keys(pages), media: mediaSources.size }, report);
