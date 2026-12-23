"use client";
import { useRouter } from "next/navigation";
import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef, type ReactNode } from "react";
import type { State } from "@/app/admin/actions";

const Errors = createContext<Record<string, string>>({});
type Action = (s: State, f: FormData) => Promise<State>;

/** نموذج إداري: يعرض أخطاء الحقول ولا يمسح ما كُتب عند الخطأ */
export function AdminForm({ action, children, submit = "حفظ", resetOnOk = false, buttons, className = "space-y-5" }: { action: Action; children: ReactNode; submit?: string; resetOnOk?: boolean; buttons?: (pending: boolean) => ReactNode; className?: string }) {
  const [state, dispatch, pending] = useActionState<State, FormData>(action, {});
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (state.ok) { if (resetOnOk) ref.current?.reset(); router.refresh(); }
    if (state.error || state.fields) ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state, resetOnOk, router]);
  return (
    <Errors value={state.fields ?? {}}>
      <form ref={ref} className={className} noValidate onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => dispatch(data));
      }}>
        {children}
        <div className="flex flex-wrap items-center gap-3">
          {buttons ? buttons(pending) : <button className="btn" disabled={pending}>{pending ? "جارٍ الحفظ…" : submit}</button>}
          <p role="status" className={state.error ? "font-semibold text-rubric" : "font-semibold text-leaf"}>{!pending && (state.error ?? state.ok)}</p>
        </div>
      </form>
    </Errors>
  );
}

type FieldProps = { name: string; label: string; hint?: string; as?: "input" | "textarea" | "select"; children?: ReactNode; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement> & { rows?: number }, "name" | "className">;
export function Field({ name, label, hint, as = "input", children, className = "", ...props }: FieldProps) {
  const error = useContext(Errors)[name];
  const id = useId();
  const common = { id, name, "aria-invalid": !!error, "aria-describedby": error || hint ? `${id}-d` : undefined, className: "field aria-[invalid=true]:border-rubric aria-[invalid=true]:border-2", ...props } as Record<string, unknown>;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {as === "textarea" ? <textarea {...common} /> : as === "select" ? <select {...common}>{children}</select> : <input {...common} />}
      {(error || hint) && <p id={`${id}-d`} className={`mt-1 text-sm ${error ? "font-semibold text-rubric" : "text-soft"}`}>{error ?? hint}</p>}
    </div>
  );
}
export function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-leaf" />{label}</label>;
}

/** زر حذف مع نافذة تأكيد */
export function DeleteButton({ action, id, what, label = "حذف" }: { action: Action; id: number; what: string; label?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, dispatch, pending] = useActionState<State, FormData>(action, {});
  const router = useRouter();
  useEffect(() => { if (state.ok) { ref.current?.close(); router.refresh(); } }, [state, router]);
  return (
    <>
      <button type="button" className="min-h-11 px-2 font-semibold text-rubric hover:underline" onClick={() => ref.current?.showModal()} aria-label={`${label}: ${what}`}>{label}</button>
      <dialog ref={ref} className="m-auto w-[min(28rem,92vw)] rounded-[4px] p-6 text-start backdrop:bg-forest/60">
        <h2 className="text-xl font-bold">تأكيد الحذف</h2>
        <p className="mt-2">سيُحذف «{what}» نهائياً ولا يمكن التراجع عن ذلك.</p>
        {state.error && <p role="alert" className="mt-3 font-semibold text-rubric">{state.error}</p>}
        <form action={dispatch} className="mt-5 flex gap-3"><input type="hidden" name="id" value={id} /><button className="btn bg-rubric hover:bg-[#8a1a14]" disabled={pending}>{pending ? "جارٍ الحذف…" : "حذف نهائي"}</button><button type="button" className="btn btn-quiet" onClick={() => ref.current?.close()}>إلغاء</button></form>
      </dialog>
    </>
  );
}
