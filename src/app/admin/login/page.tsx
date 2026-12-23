import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminForm, Field } from "@/components/admin/form";
import { currentUser } from "@/lib/auth";
import { login } from "../actions";
export const metadata: Metadata = { title: "دخول لوحة التحكم", robots: { index: false } };
export default async function Page() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-mist p-5">
      <div className="w-full max-w-md bg-white p-8 shadow-[0_18px_40px_-20px_rgb(7_51_31/.4)]">
        <Image src="/brand/logo.png" alt="" width={72} height={72} priority /><h1 className="mt-4 mb-6 font-serif text-3xl font-bold">لوحة تحكم المجلس</h1>
        <AdminForm action={login} submit="دخول"><Field name="email" label="البريد الإلكتروني" type="email" dir="ltr" autoComplete="username" required /><Field name="password" label="كلمة المرور" type="password" dir="ltr" autoComplete="current-password" required /></AdminForm>
        <p className="mt-8"><Link href="/" className="link">العودة إلى الموقع</Link></p>
      </div>
    </main>
  );
}
