import { currentUser } from "@/lib/auth";
import { dumpAll } from "@/lib/backup";
export async function GET() {
  if ((await currentUser())?.role !== "admin") return new Response("Forbidden", { status: 403 });
  return new Response(JSON.stringify(await dumpAll()), { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="allissan-${new Date().toISOString().slice(0, 10)}.json"` } });
}
