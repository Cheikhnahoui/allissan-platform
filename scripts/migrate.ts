import "./env";
import { migrate } from "drizzle-orm/postgres-js/migrator";
const { db, closeDb } = await import("../src/db");
await migrate(db, { migrationsFolder: "drizzle" });
console.log("طُبّقت هجرات المخطط");
await closeDb();
