/**
 * يزحف إلى كل صفحات الموقع من الرئيسية وخريطة الموقع، ويتحقق من كل رابط وصورة داخليين ومن روابط الموقع القديم.
 *   node scripts/check-links.mjs [http://localhost:3000]
 */
import { readFileSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:3000";
const { posts } = JSON.parse(readFileSync("content/legacy.json", "utf8"));
const seen = new Map(), queue = [], bad = [];
const issues = { h1: [], alt: [], title: [] };
const add = (u, from) => { const x = new URL(u, base); x.hash = ""; if (x.origin !== base || seen.has(x.href)) return; seen.set(x.href, from); queue.push(x.href); };
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
["/", "/robots.txt", "/rss.xml", "/sitemap.xml", "/council/texts", ...["أخبار", "المكتبة", "معجم", "af-a", "taxonomy/term/1009", "اتصل_بنا"].map((p) => "/" + p)].forEach((p) => add(p, "ثابت"));
posts.filter((p) => p.status === "published").forEach((p) => add(`/node/${p.legacyId}`, "رابط قديم"));
for (const f of Object.keys(JSON.parse(readFileSync("content/media-sources.json", "utf8"))).filter((f) => f.startsWith("/")).slice(0, 40)) add(encodeURI(f), "ملف قديم");
let pages = 0, active = 0;
async function visit(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(30_000) }).catch((e) => ({ status: 0, headers: new Headers(), text: async () => String(e) }));
  const type = r.headers.get("content-type") ?? "";
  if (r.status !== 200) { bad.push(`${r.status} ${decodeURI(url)} ← ${seen.get(url)}`); return; }
  if (type.includes("xml")) { for (const m of (await r.text()).matchAll(/<loc>(.*?)<\/loc>/g)) add(m[1].replace(/^https?:\/\/[^/]+/, base), "خريطة الموقع"); return; }
  if (!type.includes("html")) { await r.body?.cancel(); return; }
  const html = (await r.text()).replace(/<script[\s\S]*?<\/script>/g, ""), path = decodeURI(new URL(r.url).pathname);
  pages++;
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) issues.h1.push(path);
  if (!/<title>[^<]{3,}<\/title>/.test(html)) issues.title.push(path);
  if (/<img(?![^>]*\balt=)[^>]*>/.test(html)) issues.alt.push(path);
  for (const m of html.matchAll(/<(?:a|img|source)\s[^>]*?(?:href|src)="([^"]+)"/g)) { const u = decode(m[1]); if (/^(\/(?!\/)|http)/.test(u)) try { const n = new URL(u, base); if (n.pathname === "/_next/image") add(n.searchParams.get("url"), path); else if (!n.pathname.startsWith("/admin")) add(n.href, path); } catch { bad.push(`رابط مشوّه ${u} ← ${path}`); } }
}
await new Promise((done) => { const pump = () => { while (active < 16 && queue.length) { active++; visit(queue.shift()).finally(() => { active--; pump(); }); } if (!active && !queue.length) done(); }; pump(); });
console.log(`فُحص ${seen.size} رابطاً، منها ${pages} صفحة. المكسور: ${bad.length}`);
bad.slice(0, 40).forEach((b) => console.log("  ", b));
for (const [k, v] of Object.entries(issues)) if (v.length) console.log(`${k}: ${v.length}`, [...new Set(v)].slice(0, 8));
process.exit(bad.length ? 1 : 0);
