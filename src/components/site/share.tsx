"use client";
import { Check, Link2, Printer } from "lucide-react";
import { useState } from "react";

export function ShareBar({ title, url }: { title: string; url: string }) {
  const [state, setState] = useState<"" | "ok" | "fail">("");
  const u = encodeURIComponent(url), t = encodeURIComponent(title);
  const cls = "btn btn-quiet px-4";
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="مشاركة المادة">
      <a className={cls} href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer">واتساب</a>
      <a className={cls} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">فيسبوك</a>
      <a className={cls} href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer">إكس</a>
      <button type="button" className={cls} onClick={() => navigator.clipboard.writeText(url).then(() => setState("ok"), () => setState("fail"))}>{state === "ok" ? <Check aria-hidden size={17} /> : <Link2 aria-hidden size={17} />}{state === "ok" ? "نُسخ الرابط" : state === "fail" ? "تعذر النسخ" : "نسخ الرابط"}</button>
      <button type="button" className={cls} onClick={() => window.print()}><Printer aria-hidden size={17} />طباعة</button>
      <span role="status" className="sr-only">{state === "ok" && "نُسخ الرابط"}</span>
    </div>
  );
}
