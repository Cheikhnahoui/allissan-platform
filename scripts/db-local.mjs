/** خادم PostgreSQL محلي حقيقي بلا تثبيت ولا Docker. يبقى يعمل حتى Ctrl+C. بياناته في .data/pg */
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
const databaseDir = resolve(".data/pg");
const pg = new EmbeddedPostgres({
  databaseDir, user: "postgres", password: "postgres", port: 54329, persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"], onLog: () => {}, onError: (e) => console.error(String(e)),
});
const fresh = !existsSync(databaseDir + "/PG_VERSION");
if (fresh) await pg.initialise();
await pg.start();
if (fresh) await pg.createDatabase("allissan");
console.log("PostgreSQL جاهز: postgresql://postgres:postgres@127.0.0.1:54329/allissan");
const stop = async () => { await pg.stop(); process.exit(0); };
process.on("SIGINT", stop); process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
