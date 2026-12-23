import { NextResponse, type NextRequest } from "next/server";
import { db, media } from "@/db";
import { currentUser } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { saveUpload, UploadError } from "@/lib/storage";

export async function POST(req: NextRequest) {
  // معالجات المسارات لا تفحص المصدر تلقائياً كما تفعل Server Actions
  const origin = req.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "طلب مرفوض" }, { status: 403 });
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "انتهت الجلسة. سجّل الدخول من جديد." }, { status: 401 });
  if (!(await allow(`upload:${user.id}`, 200, 3600))) return NextResponse.json({ error: "بلغت حد الرفع لهذه الساعة." }, { status: 429 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "لم يصل ملف" }, { status: 400 });
  try {
    const [row] = await db.insert(media).values(await saveUpload(file)).returning();
    return NextResponse.json(row);
  } catch (e) {
    if (e instanceof UploadError) return NextResponse.json({ error: e.message }, { status: 422 });
    console.error(e);
    return NextResponse.json({ error: "تعذر حفظ الملف" }, { status: 500 });
  }
}
