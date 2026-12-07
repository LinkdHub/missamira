import Link from "next/link";
import { Plus, Edit3, Info } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { startDashboardAuth } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { formatEGP, toArabicDigits } from "@/lib/format";
import type { PackageRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardPackagesPage() {
  let packages: (PackageRow & { student_count: number; group_count: number })[] =
    [];

  const { supabase, authPromise } = await startDashboardAuth();
  {
    const [{ data: { user } }, { data: pkgs }, { data: studs }, { data: grps }] =
      await Promise.all([
        authPromise,
        supabase
          .from("packages")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase.from("students").select("package_id").eq("is_active", true),
        supabase.from("groups").select("package_id").eq("is_active", true),
      ]);
    if (!user) redirect("/dashboard/login");

    const stuCounts = new Map<string, number>();
    for (const s of studs ?? []) {
      stuCounts.set(s.package_id, (stuCounts.get(s.package_id) ?? 0) + 1);
    }

    const grpCounts = new Map<string, number>();
    for (const g of grps ?? []) {
      grpCounts.set(g.package_id, (grpCounts.get(g.package_id) ?? 0) + 1);
    }

    packages = ((pkgs ?? []) as PackageRow[]).map((p) => ({
      ...p,
      student_count: stuCounts.get(p.id) ?? 0,
      group_count: grpCounts.get(p.id) ?? 0,
    }));
  }

  return (
    <DashboardShell title="الباقات" backHref="/dashboard">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2B2D5C]">
              إدارة الباقات
            </h1>
            <p className="text-xs text-[#484A7A]">
              الأسعار والصفوف الدراسية والمزايا
            </p>
          </div>
          <Link
            href="/dashboard/packages/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF8A1F] px-4 py-2.5 text-xs font-bold text-[#2B2D5C] shadow-sm hover:opacity-95"
          >
            <Plus className="h-4 w-4" />
            <span>باقة جديدة</span>
          </Link>
        </div>

        {/* Important Pricing Rule Note */}
        <div className="flex items-start gap-2.5 rounded-2xl bg-[#FFEAD6] border border-[#FF8A1F]/40 p-4 text-xs text-[#A34800]">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <p className="font-semibold leading-relaxed">
            تنبيه: تغيير سعر الباقة ينطبق على الاشتراكات الجديدة فقط، ويحتفظ
            الطلبة الحاليون بسعرهم المثبّت وقت التسجيل.
          </p>
        </div>

        {packages.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF9FD] p-8 text-center text-sm text-[#484A7A] border border-[#C5C2DF]">
            لا توجد باقات حالياً.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-3xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-extrabold text-[#2B2D5C]">
                        {pkg.name}
                      </h2>
                      <p className="text-xs text-[#484A7A]">{pkg.subtitle}</p>
                    </div>
                    <span className="font-display text-lg font-extrabold text-[#A34800]">
                      {formatEGP(pkg.monthly_price)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-[#35386E] pt-1">
                    <span className="rounded-lg bg-[#EEEAF5] px-2.5 py-1">
                      {toArabicDigits(pkg.student_count)} مشترك
                    </span>
                    <span className="rounded-lg bg-[#EEEAF5] px-2.5 py-1">
                      {toArabicDigits(pkg.group_count)} مجموعات
                    </span>
                    <span className="rounded-lg bg-[#EEEAF5] px-2.5 py-1">
                      {toArabicDigits(pkg.sessions_per_week)} حصص/أسبوع
                    </span>
                  </div>
                </div>

                <Link
                  href={`/dashboard/packages/${pkg.id}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#2B2D5C] py-2.5 text-xs font-bold text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#FF8A1F]" />
                  <span>تعديل الباقة</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
