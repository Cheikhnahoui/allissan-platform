import { NextResponse, type NextRequest } from "next/server";
import sources from "../../../../../../content/media-sources.json";

const map = sources as Record<string, string>;
/** روابط ملفات الموقع القديم، بما فيها النسخ المصغرة، إلى النسخ المنقولة */
export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = "/sites/default/files/" + (await params).path.map(decodeURIComponent).join("/").replace(/^styles\/[^/]+\/public\//, "");
  const file = Object.hasOwn(map, path) ? map[path] : undefined;
  return file ? NextResponse.redirect(new URL(`/media/legacy/${file}`, req.url), 301) : new NextResponse("Not found", { status: 404 });
}
