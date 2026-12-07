import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { RegisterForm } from "@/components/RegisterForm";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { PackageRow } from "@/types/database";

export const dynamic = "force-dynamic";

const FALLBACK_PACKAGES: PackageRow[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "الصف السادس الابتدائي",
    subtitle: "تأسيس وبناء الفهم",
    monthly_price: 350,
    sessions_per_week: 3,
    features: ["حصص أسبوعية منتظمة", "شرح ومراجعة"],
    is_active: true,
    sort_order: 1,
    created_at: "",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "الصف الثالث الإعدادي",
    subtitle: "تأهيل شامل ومكثف",
    monthly_price: 500,
    sessions_per_week: 3,
    features: ["حصص أسبوعية منتظمة", "شرح ومراجعة"],
    is_active: true,
    sort_order: 2,
    created_at: "",
  },
];

async function getPackages(): Promise<PackageRow[]> {
  if (!isSupabaseConfigured()) return FALLBACK_PACKAGES;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("packages")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return FALLBACK_PACKAGES;
    return data as PackageRow[];
  } catch {
    return FALLBACK_PACKAGES;
  }
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string }>;
}) {
  const params = await searchParams;
  const packages = await getPackages();

  return (
    <div className="min-h-screen bg-[#D8D3E6] text-[#2B2D5C] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#C5C2DF]/60 bg-[#FAF9FD]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <BrandLogo subtitle="" />
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl bg-[#EEEAF5] px-3 py-1.5 text-xs font-semibold text-[#2B2D5C] hover:bg-[#D8D3E6] transition-colors"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>الرئيسية</span>
            </Link>
          </div>
          <span className="rounded-full bg-[#FFEAD6] px-3 py-1 text-xs font-bold text-[#A34800]">
            تسجيل الطلبة
          </span>
        </div>
      </header>

      {/* Form Body */}
      <main className="flex-1 px-4 py-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B2D5C]">
              تسجيل طالب جديد
            </h1>
            <p className="text-xs sm:text-sm text-[#484A7A]">
              املأ البيانات وسيتم تأكيد الحجز عبر واتساب خلال ٢٤ ساعة
            </p>
          </div>

          <RegisterForm
            packages={packages}
            initialPackageId={params.package}
          />
        </div>
      </main>
    </div>
  );
}
