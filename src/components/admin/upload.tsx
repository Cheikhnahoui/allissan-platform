"use client";
import { ArrowDown, ArrowUp, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Field } from "./form";

/** تُصغَّر الصور الكبيرة في المتصفح قبل الرفع، فلا تصطدم بحد حجم الطلب على Vercel */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 1_500_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.88));
    return blob && blob.size < file.size ? new File([blob], file.name, { type: "image/webp" }) : file;
  } catch { return file; }
}
export async function uploadFile(file: File): Promise<string> {
  const f = new FormData();
  f.set("file", await shrink(file));
  const r = await fetch("/admin/api/upload", { method: "POST", body: f });
  const j = await r.json().catch(() => ({ error: r.status === 413 ? "الملف أكبر من الحد المسموح" : "تعذر الرفع" }));
  if (!r.ok) throw new Error(j.error);
  return j.url;
}

export function UploadButton({ accept, multiple, onDone, label }: { accept: string; multiple?: boolean; onDone: (urls: string[]) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy?: string; error?: string }>({});
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button type="button" className="btn btn-quiet" disabled={!!state.busy} onClick={() => ref.current?.click()}><Upload aria-hidden size={17} />{state.busy ?? label}</button>
      <input ref={ref} type="file" hidden accept={accept} multiple={multiple} onChange={async (e) => {
        const files = [...(e.target.files ?? [])]; e.target.value = "";
        const urls: string[] = [];
        try { for (const [i, file] of files.entries()) { setState({ busy: files.length > 1 ? `رفع ${i + 1} من ${files.length}` : "جارٍ الرفع…" }); urls.push(await uploadFile(file)); } setState({}); }
        catch (err) { setState({ error: (err as Error).message }); }
        if (urls.length) onDone(urls);
      }} />
      {state.error && <span role="alert" className="text-sm font-semibold text-rubric">{state.error}</span>}
    </span>
  );
}

export function UrlField({ name, label, hint, defaultValue, accept, preview }: { name: string; label: string; hint?: string; defaultValue: string; accept: string; preview?: boolean }) {
  const [v, setV] = useState(defaultValue);
  return (
    <div className="space-y-2">
      <Field name={name} label={label} hint={hint} dir="ltr" value={v} onChange={(e) => setV(e.target.value)} />
      {preview && v && <img src={v} alt="معاينة الصورة" className="max-h-40 rounded-[3px] bg-mist" />}
      <div className="flex flex-wrap gap-2"><UploadButton accept={accept} label={v ? "رفع بديل" : "رفع ملف"} onDone={([u]) => setV(u)} />{v && <button type="button" className="px-2 font-semibold text-rubric hover:underline" onClick={() => setV("")}>إزالة</button>}</div>
    </div>
  );
}

export function ImagesField({ initial }: { initial: { url: string; caption: string }[] }) {
  const [items, setItems] = useState(initial);
  const move = (i: number, d: number) => setItems((a) => { const b = [...a]; [b[i], b[i + d]] = [b[i + d], b[i]]; return b; });
  const icon = "grid size-10 place-items-center rounded-[3px] hover:bg-mist disabled:opacity-30";
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">ألبوم الصور ({items.length})</legend>
      <input type="hidden" name="images" value={JSON.stringify(items.map(({ url, caption }) => ({ url, caption })))} />
      <ul className="mb-3 space-y-2">
        {items.map((im, i) => (
          <li key={im.url + i} className="flex items-center gap-2 border-b border-line pb-2">
            <img src={im.url} alt="" className="h-14 w-20 shrink-0 rounded-[3px] bg-mist object-cover" />
            <input aria-label={`وصف الصورة ${i + 1}`} placeholder="وصف الصورة" value={im.caption} onChange={(e) => setItems((a) => a.map((x, k) => (k === i ? { ...x, caption: e.target.value } : x)))} className="field" />
            <button type="button" className={icon} disabled={!i} aria-label="تقديم" onClick={() => move(i, -1)}><ArrowUp aria-hidden size={17} /></button>
            <button type="button" className={icon} disabled={i === items.length - 1} aria-label="تأخير" onClick={() => move(i, 1)}><ArrowDown aria-hidden size={17} /></button>
            <button type="button" className={`${icon} text-rubric`} aria-label="إزالة الصورة من الألبوم" onClick={() => setItems((a) => a.filter((_, k) => k !== i))}><Trash2 aria-hidden size={17} /></button>
          </li>
        ))}
      </ul>
      <UploadButton accept="image/*" multiple label="إضافة صور" onDone={(urls) => setItems((a) => [...a, ...urls.map((url) => ({ url, caption: "" }))])} />
    </fieldset>
  );
}

export function MediaUploader() {
  return <UploadButton accept="image/*,application/pdf,audio/mpeg" multiple label="رفع ملفات" onDone={() => location.reload()} />;
}
export function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" className="min-h-11 font-semibold text-leaf hover:underline" onClick={() => navigator.clipboard.writeText(new URL(text, location.origin).href).then(() => { setOk(true); setTimeout(() => setOk(false), 2000); })}>{ok ? "نُسخ" : "نسخ الرابط"}</button>;
}
