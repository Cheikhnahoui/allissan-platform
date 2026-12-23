"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="wrap py-24"><h1 className="font-serif text-4xl font-bold">تعذر تحميل الصفحة</h1><p className="mt-3 text-lg">حدث خطأ أثناء جلب المحتوى. أعد المحاولة بعد لحظات.</p><button className="btn mt-6" onClick={reset}>إعادة المحاولة</button></div>;
}
