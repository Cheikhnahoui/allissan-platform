import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

export const LOCAL_DIR = join(process.cwd(), "storage");
export const MAX_UPLOAD = process.env.VERCEL ? 4 * 1024 * 1024 : 50 * 1024 * 1024;
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY: KEY, SUPABASE_BUCKET: BUCKET = "media" } = process.env;
const remote = !!(SUPABASE_URL && KEY);
const publicPrefix = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;

export class UploadError extends Error {}
type Prepared = { data: Buffer; ext: string; mime: string; width?: number; height?: number };

/** يُعرف النوع من محتوى الملف لا من اسمه؛ والصور يعاد ترميزها فتسقط أي حمولة ملحقة وبيانات الموقع */
async function prepare(buf: Buffer): Promise<Prepared> {
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return { data: buf, ext: "pdf", mime: "application/pdf" };
  if (buf.subarray(0, 3).toString("latin1") === "ID3" || (buf[0] === 0xff && (buf[1] & 0xe6) === 0xe2)) return { data: buf, ext: "mp3", mime: "audio/mpeg" };
  try {
    const { data, info } = await sharp(buf, { limitInputPixels: 80_000_000 }).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    return { data, ext: "webp", mime: "image/webp", width: info.width, height: info.height };
  } catch {
    throw new UploadError("نوع الملف غير مدعوم. المسموح: الصور وPDF وMP3.");
  }
}

export async function saveUpload(file: File) {
  if (!file.size) throw new UploadError("الملف فارغ.");
  if (file.size > MAX_UPLOAD) throw new UploadError(`حجم الملف أكبر من ${Math.round(MAX_UPLOAD / 1048576)} ميغابايت. ارفعه إلى خدمة خارجية وألصق رابطه.`);
  const p = await prepare(Buffer.from(await file.arrayBuffer()));
  const name = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${p.ext}`;
  let url: string;
  if (remote) {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${name}`, {
      method: "POST", headers: { Authorization: `Bearer ${KEY}`, apikey: KEY!, "Content-Type": p.mime, "Cache-Control": "max-age=31536000" }, body: new Uint8Array(p.data),
    });
    if (!r.ok) throw new UploadError(`تعذر الحفظ في Supabase Storage (${r.status}). تأكد من وجود الحاوية «${BUCKET}».`);
    url = publicPrefix + name;
  } else {
    if (process.env.VERCEL) throw new UploadError("التخزين غير مهيأ. عرّف SUPABASE_URL وSUPABASE_SERVICE_ROLE_KEY في إعدادات Vercel.");
    const path = join(LOCAL_DIR, name);
    await mkdir(join(path, ".."), { recursive: true });
    await writeFile(path, p.data);
    url = `/uploads/${name}`;
  }
  return { url, filename: file.name.slice(0, 200), mime: p.mime, size: p.data.length, width: p.width, height: p.height };
}

/** ملفات /media/legacy جزء من المستودع فلا تُحذف من القرص */
export async function removeFile(url: string) {
  if (remote && url.startsWith(publicPrefix))
    await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${url.slice(publicPrefix.length)}`, { method: "DELETE", headers: { Authorization: `Bearer ${KEY}`, apikey: KEY! } });
  else if (/^\/uploads\/\d{4}-\d\d\/[\w-]+\.\w+$/.test(url)) await unlink(join(LOCAL_DIR, url.slice("/uploads/".length))).catch(() => {});
}
