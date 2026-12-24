import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { SUPABASE_CA } from "./supabase-ca";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL غير معرّف. انسخ .env.example إلى .env ثم شغّل npm run db:start");

/**
 * المحرك pg لا postgres.js: الثاني يتعلق مع Supabase Transaction pooler حين تتجاوز الاتصالات حجم مجمّعه.
 * الاتصال بـSupabase مشفر وتُفحص شهادته، والقاعدة المحلية بلا TLS.
 */
function createPool() {
  const pool = new Pool({ connectionString: url, max: process.env.VERCEL ? 5 : 10, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 15_000, ssl: new URL(url!).hostname.endsWith(".supabase.com") ? { ca: SUPABASE_CA } : undefined });
  pool.on("error", (e) => console.error("انقطع اتصال خامل بقاعدة البيانات:", e.message));
  if (process.env.VERCEL) attachDatabasePool(pool);
  return pool;
}
const g = globalThis as unknown as { __pool?: Pool };
const pool = (g.__pool ??= createPool());

export const db = drizzle(pool, { schema, casing: "snake_case" });
export const closeDb = () => pool.end();
export * from "./schema";
