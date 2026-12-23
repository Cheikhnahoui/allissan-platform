import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { del, put } from "@vercel/blob";
import sharp from "sharp";

export const LOCAL_DIR = join(process.cwd(), "storage");
export const MAX_UPLOAD = process.env.VERCEL ? 4 * 1024 * 1024 : 50 * 1024 * 1024;
/** يضيف Vercel أحد المتغيرين تلقائياً عند ربط مخزن Blob بالمشروع */
const remote = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const isBlob = (url: string) => URL.canParse(url) && new URL(url).hostname.endsWith(".public.blob.vercel-storage.com");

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
    try {
      ({ url } = await put(`media/${name}`, p.data, { access: "public", contentType: p.mime, addRandomSuffix: false, cacheControlMaxAge: 31536000 }));
    } catch (e) {
      console.error(e);
      throw new UploadError("تعذر الحفظ في Vercel Blob. تأكد من أن المخزن عام ومربوط بالمشروع.");
    }
  } else {
    if (process.env.VERCEL) throw new UploadError("التخزين غير مهيأ. اربط مخزن Blob بالمشروع من تبويب Storage في Vercel ثم أعد النشر.");
    const path = join(LOCAL_DIR, name);
    await mkdir(join(path, ".."), { recursive: true });
    await writeFile(path, p.data);
    url = `/uploads/${name}`;
  }
  return { url, filename: file.name.slice(0, 200), mime: p.mime, size: p.data.length, width: p.width, height: p.height };
}

/** ملفات /media/legacy جزء من المستودع فلا تُحذف من القرص */
export async function removeFile(url: string) {
  if (isBlob(url)) { if (remote) await del(url); }
  else if (/^\/uploads\/\d{4}-\d\d\/[\w-]+\.\w+$/.test(url)) await unlink(join(LOCAL_DIR, url.slice("/uploads/".length))).catch(() => {});
}
