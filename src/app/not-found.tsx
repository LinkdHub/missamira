import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#D8D3E6] px-4 text-center text-[#2B2D5C]">
      <h1 className="font-display text-3xl font-extrabold">الصفحة غير موجودة</h1>
      <p className="text-sm text-[#484A7A]">
        الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
      </p>
      <Link
        href="/"
        className="rounded-2xl bg-[#FF8A1F] px-6 py-3 text-sm font-bold text-[#2B2D5C]"
      >
        العودة للرئيسية
      </Link>
    </main>
  );
}
