import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-24"><h1 className="font-serif text-5xl font-bold">الصفحة غير موجودة</h1><p className="mt-3 text-lg">ربما تغيّر الرابط أو حُذفت المادة. ابحث عنها بعنوانها:</p><form action="/search" role="search" className="mt-6 flex max-w-lg gap-2"><label className="grow"><span className="sr-only">كلمة البحث</span><input name="q" type="search" className="field" /></label><button className="btn">ابحث</button></form><p className="mt-6"><Link href="/" className="link">العودة إلى الرئيسية</Link></p></div>;
}
