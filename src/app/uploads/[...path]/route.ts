import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOCAL_DIR } from "@/lib/storage";

const MIME: Record<string, string> = { webp: "image/webp", pdf: "application/pdf", mp3: "audio/mpeg" };
/** يخدم الملفات المرفوعة محلياً (حين لا يُستعمل Supabase Storage) */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const m = (await params).path.join("/").match(/^\d{4}-\d\d\/[\w-]+\.(webp|pdf|mp3)$/);
  if (!m) return new Response("Not found", { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(join(LOCAL_DIR, m[0]))), { headers: { "Content-Type": MIME[m[1]], "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
