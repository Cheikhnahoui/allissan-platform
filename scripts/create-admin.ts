/** ينشئ مديراً أو يعيد ضبط كلمة مروره من متغيرات البيئة ADMIN_EMAIL وADMIN_NAME وADMIN_PASSWORD */
import "./env";
import { hashPassword } from "../src/lib/password";
const { ADMIN_EMAIL: email, ADMIN_NAME: name, ADMIN_PASSWORD: password } = process.env;
if (!email || !password) throw new Error("عرّف ADMIN_EMAIL وADMIN_PASSWORD في ملف .env");
if (password.length < 10) throw new Error("كلمة المرور يجب ألا تقل عن 10 أحرف");
const { db, users, closeDb } = await import("../src/db");
const passwordHash = await hashPassword(password);
const row = { name: name || "مدير المنصة", email: email.trim().toLowerCase(), passwordHash, role: "admin" as const, active: true };
await db.insert(users).values(row).onConflictDoUpdate({ target: users.email, set: { passwordHash, role: "admin", active: true } });
console.log(`حساب المدير جاهز: ${row.email}`);
await closeDb();
