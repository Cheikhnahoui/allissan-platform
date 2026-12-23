"use client";
import { useSyncExternalStore } from "react";
import { formatDate, formatHijri } from "@/lib/arabic";

/** يُحسب في المتصفح لأن الصفحات محفوظة مسبقاً وقد تُعرض بعد يوم توليدها */
export function Today() {
  const text = useSyncExternalStore(() => () => {}, () => { const d = new Date(); return `${formatHijri(d)}|، الموافق ${formatDate(d)}`; }, () => "");
  const [hijri, rest] = text.split("|");
  return <p className="min-h-5 truncate">{hijri}<span className="hidden sm:inline">{rest}</span></p>;
}
