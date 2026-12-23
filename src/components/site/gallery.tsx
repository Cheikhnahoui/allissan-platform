"use client";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

export function Gallery({ images, title }: { images: { url: string; caption: string }[]; title: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const go = (d: number) => setI((v) => (v + d + images.length) % images.length);
  const btn = "grid size-12 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30";
  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3">
        {images.map((im, n) => (
          <li key={im.url} className="mb-3 break-inside-avoid">
            <button type="button" onClick={() => { setI(n); ref.current?.showModal(); }} aria-label={`تكبير الصورة ${n + 1} من ${images.length}`} className="block w-full overflow-hidden rounded-[3px] bg-mist">
              <Image src={im.url} alt={im.caption || `${title} (${n + 1})`} width={800} height={600} sizes="(min-width:768px) 25rem, 47vw" className="h-auto w-full" />
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={ref} aria-label="عارض الصور" onKeyDown={(e) => { if (e.key === "ArrowRight") go(-1); if (e.key === "ArrowLeft") go(1); }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/95 text-white">
        <div className="flex h-full flex-col p-3">
          <div className="flex items-center justify-between"><p>{i + 1} / {images.length}</p><button type="button" className={btn} aria-label="إغلاق" onClick={() => ref.current?.close()}><X aria-hidden /></button></div>
          <div className="relative min-h-0 grow">{images[i] && <Image src={images[i].url} alt={images[i].caption || `${title} (${i + 1})`} fill sizes="100vw" className="object-contain" />}</div>
          <div className="flex items-center justify-center gap-4 pt-3">{images.length > 1 && <button type="button" className={btn} aria-label="السابقة" onClick={() => go(-1)}><ChevronRight aria-hidden /></button>}<p>{images[i]?.caption}</p>{images.length > 1 && <button type="button" className={btn} aria-label="التالية" onClick={() => go(1)}><ChevronLeft aria-hidden /></button>}</div>
        </div>
      </dialog>
    </>
  );
}
