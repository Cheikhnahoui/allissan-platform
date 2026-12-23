/** نسخة احتياطية كاملة للجداول في backups/ بصيغة JSON (بلا الجلسات) */
import "./env";
import { mkdirSync, writeFileSync } from "node:fs";
const { closeDb } = await import("../src/db");
const { dumpAll } = await import("../src/lib/backup");
mkdirSync("backups", { recursive: true });
const file = `backups/allissan-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
writeFileSync(file, JSON.stringify(await dumpAll({ includeUsers: true })));
console.log("حُفظت النسخة في", file);
await closeDb();
