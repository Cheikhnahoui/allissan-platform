import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";

/** حاجز أول سريع؛ التحقق الفعلي من الجلسة والصلاحية في requireUser داخل كل صفحة وإجراء */
export function proxy(req: NextRequest) {
  if (req.nextUrl.pathname !== "/admin/login" && !req.cookies.has(SESSION_COOKIE)) return NextResponse.redirect(new URL("/admin/login", req.url));
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
export const config = { matcher: ["/admin/:path*"] };
