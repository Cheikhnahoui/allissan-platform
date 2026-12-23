"use client";
import { useState } from "react";

const LETTERS: [string, string][] = [["ا", "ألف"], ["ب", "باء"], ["ت", "تاء"], ["ث", "ثاء"], ["ج", "جيم"], ["ح", "حاء"], ["خ", "خاء"], ["د", "دال"], ["ذ", "ذال"], ["ر", "راء"], ["ز", "زاي"], ["س", "سين"], ["ش", "شين"], ["ص", "صاد"],
  ["ض", "ضاد"], ["ط", "طاء"], ["ظ", "ظاء"], ["ع", "عين"], ["غ", "غين"], ["ف", "فاء"], ["ق", "قاف"], ["ك", "كاف"], ["ل", "لام"], ["م", "ميم"], ["ن", "نون"], ["ه", "هاء"], ["و", "واو"], ["ي", "ياء"]];
const FONTS = [["نسخ أميري", "font-serif"], ["روودو، على نمط الكتابة في غرب إفريقيا", "font-africa"], ["خط حديث للشاشات", "font-sans"]];
const J = "\u200d"; // واصل صفري العرض: يُظهر صورة الحرف المتصلة منفردة
const JOINS_ONLY_BEFORE = "ادذرزو";

export function LetterGallery() {
  const [i, setI] = useState(14); // الضاد
  const [ch, name] = LETTERS[i];
  const stops = JOINS_ONLY_BEFORE.includes(ch);
  const forms: [string, string][] = [["منفرداً", ch], ["في أول الكلمة", stops ? ch : ch + J], ["في وسطها", stops ? J + ch : J + ch + J], ["في آخرها", J + ch]];
  return (
    <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16 lg:py-16">
      <div role="group" aria-label="الحروف" className="grid grid-cols-7 gap-1 self-start">
        {LETTERS.map(([c, n], k) => <button key={c} type="button" aria-label={n} aria-pressed={k === i} onClick={() => setI(k)} className="grid aspect-square place-items-center rounded-[3px] bg-mist pb-1 font-serif text-3xl hover:bg-line aria-pressed:bg-leaf aria-pressed:text-white">{c}</button>)}
      </div>
      <div aria-live="polite">
        <h2 className="font-serif text-4xl font-bold">حرف ال{name}</h2>
        {stops && <p className="text-soft">لا يتصل بما بعده.</p>}
        <div className="mt-4">
          {FONTS.map(([label, cls]) => (
            <section key={cls} className="border-t border-line py-5"><h3 className="text-sm text-soft">{label}</h3>
              <ul className="grid grid-cols-2 sm:grid-cols-4">{forms.map(([pos, g]) => <li key={pos} className="text-center"><span className={`${cls} block text-7xl leading-[1.9] text-leaf`}>{g}</span><span className="text-sm">{pos}</span></li>)}</ul></section>
          ))}
        </div>
      </div>
    </div>
  );
}
