"use server";
import { z } from "zod";
import { db, messages } from "@/db";
import { allow, clientIp } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2, "اكتب اسمك").max(120, "الاسم طويل جداً"),
  email: z.string().trim().max(200).pipe(z.email("اكتب بريداً إلكترونياً صحيحاً، مثل name@example.com")),
  subject: z.string().trim().max(200, "الموضوع طويل جداً"),
  body: z.string().trim().min(10, "اكتب رسالتك في عشرة أحرف على الأقل").max(5000, "الرسالة أطول من 5000 حرف"),
});
export type ContactState = { ok?: boolean; error?: string; fields?: Partial<Record<"name" | "email" | "subject" | "body", string>>; values?: Record<string, string> };

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  const get = (k: string) => String(form.get(k) ?? "");
  const values = { name: get("name"), email: get("email"), subject: get("subject"), body: get("body") };
  if (get("website")) return { ok: true }; // حقل خفي لا يملؤه إلا المتطفلون الآليون
  const r = schema.safeParse(values);
  if (!r.success) return { values, fields: Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message])) };
  if (!(await allow(`contact:${await clientIp()}`, 5, 3600))) return { values, error: "أرسلت عدة رسائل خلال ساعة. حاول لاحقاً أو راسلنا بالبريد." };
  await db.insert(messages).values(r.data);
  return { ok: true };
}
