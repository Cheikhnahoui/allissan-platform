import type { ReactNode } from "react";
export function Title({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return <div className="mb-7 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">{children}</h1><div className="flex flex-wrap gap-2">{actions}</div></div>;
}
export const Notice = ({ children, bad }: { children: ReactNode; bad?: boolean }) => <p role="status" className={`mb-6 rounded-[3px] p-4 font-semibold ${bad ? "bg-rubric/10 text-rubric" : "bg-leaf/10 text-leaf-dark"}`}>{children}</p>;
export const Status = ({ status, date }: { status: "draft" | "published"; date?: Date }) => {
  const later = status === "published" && date && date > new Date();
  return <span className={`inline-block rounded-[3px] px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${status === "draft" ? "bg-line" : later ? "bg-sun/50" : "bg-leaf/15 text-leaf-dark"}`}>{status === "draft" ? "مسودة" : later ? "مجدولة" : "منشورة"}</span>;
};
/** صف قابل للفتح يحوي نموذج التعديل */
export function Editable({ summary, children }: { summary: ReactNode; children: ReactNode }) {
  return <details className="border-t border-line"><summary className="flex min-h-14 list-none items-center gap-4 py-2 hover:bg-mist [&::-webkit-details-marker]:hidden"><span className="min-w-0 grow">{summary}</span><span className="px-2 font-semibold text-leaf">تعديل</span></summary><div className="bg-mist p-5">{children}</div></details>;
}
