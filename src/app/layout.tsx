import type { Metadata, Viewport } from "next";
import { Amiri, IBM_Plex_Sans_Arabic, Ruwudu } from "next/font/google";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/constants";
import "./globals.css";

const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "600", "700"], variable: "--font-plex" });
const amiri = Amiri({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--font-amiri" });
// روودو: خط على نمط الكتابة العربية في غرب إفريقيا، لقسم «العربية في إفريقيا» ومعرض الحرف
const ruwudu = Ruwudu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ruwudu", preload: false });

const NAME = "مجلس اللسان العربي بموريتانيا";
const DESCRIPTION = "الموقع الرسمي لمجلس اللسان العربي بموريتانيا: أخبار ومحاضرات وندوات ومقالات ومعالجات لغوية ومكتبة ومعجم في خدمة العربية.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: NAME, template: `%s | ${NAME}` },
  description: DESCRIPTION,
  openGraph: { siteName: NAME, locale: "ar_MR", type: "website", images: ["/brand/og.jpg"] },
  twitter: { card: "summary_large_image" },
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};
export const viewport: Viewport = { themeColor: "#07331f" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ar" dir="rtl" className={`${plex.variable} ${amiri.variable} ${ruwudu.variable}`}><body>{children}</body></html>;
}
