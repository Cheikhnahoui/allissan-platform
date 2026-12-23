"use client";
import { useActionState } from "react";
import { sendMessage, type ContactState } from "./actions";

export function ContactForm() {
  const [s, action, pending] = useActionState<ContactState, FormData>(sendMessage, {});
  if (s.ok) return <div role="status" className="bg-mist p-8"><h3 className="font-serif text-2xl font-bold">وصلت رسالتك</h3><p className="mt-1">ستطلع عليها الأمانة العامة وترد على بريدك.</p></div>;
  const f = (name: "name" | "email" | "subject" | "body", label: string, props: Record<string, unknown> = {}) => {
    const err = s.fields?.[name], common = { id: name, name, defaultValue: s.values?.[name], "aria-invalid": !!err, "aria-describedby": err ? `${name}-e` : undefined, className: "field aria-[invalid=true]:border-rubric", ...props };
    return <div><label htmlFor={name} className="mb-1 block font-semibold">{label}</label>{name === "body" ? <textarea rows={7} {...common} /> : <input {...common} />}{err && <p id={`${name}-e`} className="mt-1 text-rubric">{err}</p>}</div>;
  };
  return (
    <form action={action} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">{f("name", "الاسم", { autoComplete: "name", required: true, maxLength: 120 })}{f("email", "البريد الإلكتروني", { type: "email", dir: "ltr", autoComplete: "email", required: true, maxLength: 200 })}</div>
      {f("subject", "الموضوع (اختياري)", { maxLength: 200 })}
      {f("body", "الرسالة", { required: true, maxLength: 5000 })}
      <div className="hidden" aria-hidden><label>لا تملأ هذا الحقل<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {s.error && <p role="alert" className="text-rubric">{s.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "جارٍ الإرسال…" : "إرسال الرسالة"}</button>
    </form>
  );
}
