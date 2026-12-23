import type { ReactNode } from "react";
import { Footer, Header } from "@/components/site/chrome";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="absolute start-4 -top-20 z-50 bg-sun px-5 py-3 font-bold text-forest focus:top-4">تجاوز إلى المحتوى</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
