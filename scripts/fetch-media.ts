/**
 * المرحلة 2 من النقل: ينزّل ملفات content/media-sources.json ويحوّل الصور إلى WebP بعرض أقصاه 1600 بكسل
 *   npx tsx scripts/fetch-media.ts      (قابل للاستئناف: يتجاوز الموجود)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
const out = "public/media/legacy";
mkdirSync(out, { recursive: true });
const jobs = Object.entries(JSON.parse(readFileSync("content/media-sources.json", "utf8")) as Record<string, string>).filter(([, f]) => !existsSync(`${out}/${f}`));
const failed: Record<string, string> = {};
let bytes = 0;
async function run([src, file]: [string, string]) {
  const url = src.startsWith("http") ? src : "https://allissan.org" + src.split("/").map(encodeURIComponent).join("/");
  for (let k = 0; ; k++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { fatal: r.status < 500 });
      let buf = Buffer.from(await r.arrayBuffer());
      if (file.endsWith(".webp")) buf = await sharp(buf, { failOn: "none" }).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      writeFileSync(`${out}/${file}`, buf); bytes += buf.length; return;
    } catch (e: any) {
      if (e.fatal || k >= 2) { failed[src] = String(e.message); return; }
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift()); ) await run(j); }));
writeFileSync("content/media-missing.json", JSON.stringify(failed, null, 1));
console.log(`تم. الحجم المضاف ${(bytes / 1e6).toFixed(1)} م.ب، والمتعذّر ${Object.keys(failed).length}`, failed);
