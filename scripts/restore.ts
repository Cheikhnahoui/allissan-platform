/** يستعيد نسخة أنشأها db:backup أو لوحة التحكم. يستبدل المحتوى الحالي كله داخل معاملة واحدة.
 *  الاستعمال: npm run db:restore -- backups/الملف.json --yes */
import "./env";
import { readFileSync } from "node:fs";
import { getTableColumns, getTableName, sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import * as s from "../src/db";

const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!file) throw new Error("حدّد ملف النسخة: npm run db:restore -- backups/الملف.json --yes");
const dump = JSON.parse(readFileSync(file, "utf8")) as Record<string, Record<string, unknown>[]>;
// الترتيب يراعي المفاتيح الأجنبية
const order: [string, PgTable][] = [
  ["users", s.users], ["categories", s.categories], ["posts", s.posts], ["postImages", s.postImages], ["tags", s.tags], ["postTags", s.postTags],
  ["pages", s.pages], ["announcements", s.announcements], ["lexicon", s.lexicon], ["media", s.media], ["messages", s.messages], ["settings", s.settings],
];
const missing = order.filter(([k]) => k !== "users" && !Array.isArray(dump[k])).map(([k]) => k);
if (missing.length) throw new Error(`الملف ليس نسخة كاملة، ينقصه: ${missing.join("، ")}`);
const target = new URL(process.env.DATABASE_URL!);
console.log(`نسخة ${dump.createdAt} ← ${target.host}${target.pathname}`);
if (!process.argv.includes("--yes")) {
  console.log("سيُستبدل المحتوى الحالي كله. أضف --yes للتنفيذ.");
} else {
  await s.db.transaction(async (tx) => {
    const tables = order.filter(([k]) => dump[k]);
    const known = dump.users ? null : new Set((await tx.select({ id: s.users.id }).from(s.users)).map((u) => u.id));
    await tx.execute(sql.raw(`truncate ${tables.map(([, t]) => `"${getTableName(t)}"`).join(", ")} cascade`));
    for (const [key, table] of tables) {
      const cols = getTableColumns(table);
      const rows = dump[key].map((r) => Object.fromEntries(Object.entries(r).map(([c, v]) => {
        if (c === "createdBy" && known && !known.has(v as number)) return [c, null];
        return [c, v !== null && cols[c]?.dataType === "date" ? new Date(v as string) : v];
      })));
      for (let i = 0; i < rows.length; i += 100) await tx.insert(table).values(rows.slice(i, i + 100));
      if (cols.id?.columnType === "PgSerial") await tx.execute(sql.raw(`select setval(pg_get_serial_sequence('"${getTableName(table)}"', 'id'), coalesce((select max(id) from "${getTableName(table)}"), 0) + 1, false)`));
      console.log(`  ${key}: ${rows.length}`);
    }
  });
  console.log("اكتملت الاستعادة. أعد نشر الموقع أو احفظ أي مادة من اللوحة لتتجدد الصفحات المحفوظة.");
}
await s.closeDb();
