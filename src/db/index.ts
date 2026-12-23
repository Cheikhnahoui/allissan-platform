import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL غير معرّف. انسخ .env.example إلى .env ثم شغّل npm run db:start");

const g = globalThis as unknown as { __sql?: ReturnType<typeof postgres> };
/** prepare:false لازم مع Supabase Transaction pooler */
const client = (g.__sql ??= postgres(url, { prepare: false, max: process.env.VERCEL ? 3 : 10, idle_timeout: 20 }));

export const db = drizzle(client, { schema, casing: "snake_case" });
export const closeDb = () => client.end();
export * from "./schema";
