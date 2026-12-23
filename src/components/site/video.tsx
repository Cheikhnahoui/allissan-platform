"use client";
import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

/** لا يُحمَّل مشغّل يوتيوب إلا بعد الضغط: أسرع وأحفظ للخصوصية */
export function VideoPlayer({ id, title, cover, className = "" }: { id: string; title: string; cover?: string; className?: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className={`relative aspect-video overflow-hidden rounded-[3px] bg-forest ${className}`}>
      {on ? <iframe className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&hl=ar`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        : (
          <button type="button" onClick={() => setOn(true)} aria-label={`تشغيل: ${title}`} className="group absolute inset-0 size-full">
            {cover && <Image src={cover} alt="" fill sizes="(min-width:1024px) 50rem, 95vw" className="object-cover opacity-90" />}
            <span className="absolute inset-0 m-auto grid size-20 place-items-center rounded-full bg-sun text-forest transition-transform group-hover:scale-110"><Play aria-hidden size={32} fill="currentColor" /></span>
          </button>
        )}
    </div>
  );
}
