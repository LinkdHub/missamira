import Link from "next/link";
import {
  Users,
  CalendarCheck,
  Wallet,
  AlertCircle,
  ClipboardList,
  Layers,
  Award,
  PlusCircle,
  Bell,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { startDashboardAuth } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  formatBillingMonthArabic,
  formatDateArabic,
  formatEGP,
  getCurrentBillingMonth,
  toArabicDigits,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const billingMonth = getCurrentBillingMonth();
  const todayStr = formatDateArabic(new Date());

  let activePackagesCount = 0;
  let activeGroupsCount = 0;
  let pendingRequestsCount = 0;
  let totalStudents = 0;
  let paidCount = 0;
  let totalCollected = 0;
  let attendancePct = 0;
  let groupsList: {
    id: string;
    name: string;
    schedule_label: string;
    capacity: number;
    package_name: string;
    student_count: number;
  }[] = [];

  const { supabase, authPromise } = await startDashboardAuth();
  {

    const [
      { data: { user } },
      { data: pkgs },
      { data: grps },
      { count: reqCount },
      { data: studs },
      { data: pays },
      { data: att },
    ] = await Promise.all([
      authPromise,
      supabase.from("packages").select("id, name").eq("is_active", true),
      supabase
        .from("groups")
        .select("id, name, schedule_label, capacity, package_id")
        .eq("is_active", true),
      supabase
        .from("registration_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("students")
        .select("id, group_id, is_active")
        .eq("is_active", true),
      supabase
        .from("payments")
        .select("student_id, amount")
        .eq("billing_month", billingMonth),
      supabase
        .from("attendance")
        .select("status")
        .gte(
          "session_date",
          new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
        ),
    ]);
    if (!user) redirect("/dashboard/login");

    activePackagesCount = pkgs?.length ?? 0;
    activeGroupsCount = grps?.length ?? 0;
    pendingRequestsCount = reqCount ?? 0;
    totalStudents = studs?.length ?? 0;

    const paidStudentIds = new Set((pays ?? []).map((p) => p.student_id));
    paidCount = paidStudentIds.size;
    totalCollected = (pays ?? []).reduce((sum, p) => sum + (p.amount ?? 0), 0);

    const totalAtt = att?.length ?? 0;
    const presentAtt = (att ?? []).filter((a) => a.status === "present").length;
    attendancePct = totalAtt > 0 ? Math.round((presentAtt / totalAtt) * 100) : 100;

    const pkgMap = new Map((pkgs ?? []).map((p) => [p.id, p.name]));
    const countByGroup = new Map<string, number>();
    for (const s of studs ?? []) {
      countByGroup.set(s.group_id, (countByGroup.get(s.group_id) ?? 0) + 1);
    }

    groupsList = (grps ?? []).map((g) => ({
      id: g.id,
      name: g.name,
      schedule_label: g.schedule_label,
      capacity: g.capacity,
      package_name: pkgMap.get(g.package_id) ?? "",
      student_count: countByGroup.get(g.id) ?? 0,
    }));
  }

  const unpaidCount = Math.max(0, totalStudents - paidCount);

  return (
    <DashboardShell title="الرئيسية">
      <div className="space-y-6">
        {/* Greeting */}
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-extrabold text-[#2B2D5C]">
            أهلاً، ميس أميرة
          </h1>
          <p className="text-xs sm:text-sm text-[#484A7A]">
            {todayStr} · {toArabicDigits(activePackagesCount)} باقات ·{" "}
            {toArabicDigits(activeGroupsCount)} مجموعات نشطة
          </p>
        </div>

        {/* Pending Requests Alert */}
        {pendingRequestsCount > 0 && (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFEAD6] border border-[#FF8A1F]/40 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8A1F] text-[#2B2D5C]">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-[#2B2D5C]">
                  {toArabicDigits(pendingRequestsCount)} طلبات تسجيل جديدة
                </p>
                <p className="text-xs text-[#A34800]">
                  بانتظار القبول والتسكين في مجموعة
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/requests"
              className="shrink-0 rounded-xl bg-[#2B2D5C] px-4 py-2 text-xs font-bold text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
            >
              مراجعة الآن
            </Link>
          </div>
        )}

        {/* 4 KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]/70">
            <div className="flex items-center justify-between mb-2">
              <Users className="h-4 w-4 text-[#35386E]" />
              <span className="text-[11px] font-semibold text-[#484A7A]">
                {toArabicDigits(activeGroupsCount)} مجموعات
              </span>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#2B2D5C]">
              {toArabicDigits(totalStudents)}
            </p>
            <p className="text-xs text-[#484A7A] mt-0.5">إجمالي الطلبة</p>
          </div>

          <div className="rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]/70">
            <div className="flex items-center justify-between mb-2">
              <CalendarCheck className="h-4 w-4 text-[#27734D]" />
              <span className="text-[11px] font-semibold text-[#27734D]">
                آخر ٧ أيام
              </span>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#2B2D5C]">
              {toArabicDigits(attendancePct)}٪
            </p>
            <p className="text-xs text-[#484A7A] mt-0.5">نسبة حضور الأسبوع</p>
          </div>

          <div className="rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]/70">
            <div className="flex items-center justify-between mb-2">
              <Wallet className="h-4 w-4 text-[#A34800]" />
              <span className="text-[11px] font-semibold text-[#484A7A]">
                ({toArabicDigits(paidCount)}/{toArabicDigits(totalStudents)})
              </span>
            </div>
            <p className="font-display text-xl font-extrabold text-[#2B2D5C]">
              {formatEGP(totalCollected)}
            </p>
            <p className="text-xs text-[#484A7A] mt-0.5">
              تحصيل {formatBillingMonthArabic(billingMonth)}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]/70">
            <div className="flex items-center justify-between mb-2">
              <AlertCircle className="h-4 w-4 text-[#A34800]" />
              <Link
                href="/dashboard/subscriptions"
                className="text-[11px] font-bold text-[#A34800] hover:underline"
              >
                عرض
              </Link>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#2B2D5C]">
              {toArabicDigits(unpaidCount)} طلاب
            </p>
            <p className="text-xs text-[#484A7A] mt-0.5">متأخرون عن الدفع</p>
          </div>
        </div>

        {/* Today's / Active Sessions */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#2B2D5C]">
              المجموعات النشطة ({toArabicDigits(groupsList.length)})
            </h2>
            <Link
              href="/dashboard/groups"
              className="text-xs font-bold text-[#A34800] hover:underline"
            >
              إدارة المجموعات
            </Link>
          </div>

          {groupsList.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF9FD] p-6 text-center text-xs text-[#484A7A] border border-[#C5C2DF]">
              لا توجد مجموعات نشطة حالياً. يمكنك إضافة مجموعة من صفحة إدارة المجموعات.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {groupsList.map((grp) => (
                <div
                  key={grp.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]/80"
                >
                  <div className="space-y-1">
                    <p className="font-display text-sm font-bold text-[#2B2D5C]">
                      {grp.package_name} · {grp.name}
                    </p>
                    <p className="text-xs text-[#484A7A]">
                      {grp.schedule_label} · {toArabicDigits(grp.student_count)}{" "}
                      طالب (سعة {toArabicDigits(grp.capacity)})
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/attendance?group=${grp.id}`}
                    className="shrink-0 rounded-xl bg-[#FF8A1F] px-3.5 py-2 text-xs font-bold text-[#2B2D5C] hover:opacity-95"
                  >
                    بدء الغياب
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-[#2B2D5C]">
            إجراءات سريعة
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              href="/dashboard/groups"
              className="flex items-center gap-2.5 rounded-2xl bg-[#2B2D5C] p-4 text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
            >
              <Layers className="h-5 w-5 text-[#FF8A1F] shrink-0" />
              <span className="font-display text-xs font-bold">
                إدارة المجموعات
              </span>
            </Link>

            <Link
              href="/dashboard/grades"
              className="flex items-center gap-2.5 rounded-2xl bg-[#2B2D5C] p-4 text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
            >
              <Award className="h-5 w-5 text-[#FF8A1F] shrink-0" />
              <span className="font-display text-xs font-bold">
                رصد الدرجات
              </span>
            </Link>

            <Link
              href="/dashboard/payments/new"
              className="flex items-center gap-2.5 rounded-2xl bg-[#2B2D5C] p-4 text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
            >
              <PlusCircle className="h-5 w-5 text-[#FF8A1F] shrink-0" />
              <span className="font-display text-xs font-bold">
                تسجيل دفعة اشتراك
              </span>
            </Link>

            <Link
              href="/dashboard/requests"
              className="flex items-center gap-2.5 rounded-2xl bg-[#2B2D5C] p-4 text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
            >
              <ClipboardList className="h-5 w-5 text-[#FF8A1F] shrink-0" />
              <span className="font-display text-xs font-bold">
                طلبات التسجيل ({toArabicDigits(pendingRequestsCount)})
              </span>
            </Link>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
