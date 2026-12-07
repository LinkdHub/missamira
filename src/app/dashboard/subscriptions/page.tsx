import Link from "next/link";
import { CalendarCheck, Wallet, PlusCircle, MessageCircle } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { startDashboardAuth } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  formatBillingMonthArabic,
  formatEGP,
  getCurrentBillingMonth,
  toArabicDigits,
} from "@/lib/format";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function DashboardSubscriptionsPage() {
  const billingMonth = getCurrentBillingMonth();

  let totalStudents = 0;
  let paidCount = 0;
  let totalCollected = 0;
  let weeklyAttendancePct = 100;
  let firstGroup: { id: string; name: string; schedule_label: string } | null =
    null;
  let unpaidStudents: {
    id: string;
    full_name: string;
    parent_whatsapp: string;
    package_name: string;
    group_name: string;
    locked_monthly_price: number;
  }[] = [];

  const { supabase, authPromise } = await startDashboardAuth();
  {
    const [
      { data: { user } },
      { data: studs },
      { data: pkgs },
      { data: grps },
      { data: pays },
      { data: att },
    ] = await Promise.all([
      authPromise,
      supabase
        .from("students")
        .select(
          "id, full_name, parent_whatsapp, package_id, group_id, locked_monthly_price"
        )
        .eq("is_active", true)
        .order("full_name", { ascending: true }),
      supabase.from("packages").select("id, name"),
      supabase.from("groups").select("id, name, schedule_label").eq("is_active", true),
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

    const pkgMap = new Map((pkgs ?? []).map((p) => [p.id, p.name]));
    const grpMap = new Map((grps ?? []).map((g) => [g.id, g.name]));
    firstGroup = grps?.[0] ?? null;

    const paidIds = new Set((pays ?? []).map((p) => p.student_id));
    paidCount = paidIds.size;
    totalStudents = studs?.length ?? 0;
    totalCollected = (pays ?? []).reduce((sum, p) => sum + (p.amount ?? 0), 0);

    const attTotal = att?.length ?? 0;
    const attPresent = (att ?? []).filter((a) => a.status === "present").length;
    weeklyAttendancePct =
      attTotal > 0 ? Math.round((attPresent / attTotal) * 100) : 100;

    unpaidStudents = (studs ?? [])
      .filter((s) => !paidIds.has(s.id))
      .map((s) => ({
        id: s.id,
        full_name: s.full_name,
        parent_whatsapp: s.parent_whatsapp,
        package_name: pkgMap.get(s.package_id) ?? "",
        group_name: grpMap.get(s.group_id) ?? "",
        locked_monthly_price: s.locked_monthly_price,
      }));
  }

  const progressPct =
    totalStudents > 0 ? Math.round((paidCount / totalStudents) * 100) : 0;

  return (
    <DashboardShell title="الاشتراكات" backHref="/dashboard">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2B2D5C]">
              الاشتراكات وحضور الأسبوع
            </h1>
            <p className="text-xs text-[#484A7A]">
              متابعة سداد شهر {formatBillingMonthArabic(billingMonth)}
            </p>
          </div>
          <Link
            href="/dashboard/payments/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF8A1F] px-4 py-2.5 text-xs font-bold text-[#2B2D5C] shadow-sm hover:opacity-95"
          >
            <PlusCircle className="h-4 w-4" />
            <span>تسجيل دفعة</span>
          </Link>
        </div>

        {/* Today's Session & Weekly Attendance */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#2B2D5C] p-5 text-[#F7F6FC] flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-[#C5C2DF]">حصة اليوم</p>
              <p className="font-display text-sm font-bold mt-0.5">
                {firstGroup ? firstGroup.name : "لا توجد مجموعة نشطة"}
              </p>
              {firstGroup && (
                <p className="text-xs text-[#9C9EC4] mt-0.5">
                  {firstGroup.schedule_label}
                </p>
              )}
            </div>
            {firstGroup && (
              <Link
                href={`/dashboard/attendance?group=${firstGroup.id}`}
                className="shrink-0 rounded-xl bg-[#FF8A1F] px-3.5 py-2 text-xs font-bold text-[#2B2D5C]"
              >
                بدء الغياب
              </Link>
            )}
          </div>

          <div className="rounded-2xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] flex items-center justify-between">
            <div>
              <p className="text-xs text-[#484A7A]">نسبة حضور الأسبوع</p>
              <p className="font-display text-2xl font-extrabold text-[#27734D] mt-0.5">
                {toArabicDigits(weeklyAttendancePct)}٪
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E3F3EA] text-[#27734D]">
              <CalendarCheck className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Monthly Payment Progress */}
        <div className="rounded-3xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#A34800]" />
              <span className="font-display text-sm font-bold text-[#2B2D5C]">
                تحصيل {formatBillingMonthArabic(billingMonth)}
              </span>
            </div>
            <span className="font-display text-sm font-extrabold text-[#2B2D5C]">
              {formatEGP(totalCollected)}
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-[#EEEAF5]">
            <div
              className="h-full rounded-full bg-[#27734D] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-[#484A7A]">
            <span>
              سدد {toArabicDigits(paidCount)} من {toArabicDigits(totalStudents)}{" "}
              طالب
            </span>
            <span className="font-bold text-[#27734D]">
              {toArabicDigits(progressPct)}٪
            </span>
          </div>
        </div>

        {/* Unpaid Students List */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-[#2B2D5C]">
            الطلاب غير المسددين ({toArabicDigits(unpaidStudents.length)})
          </h2>

          {unpaidStudents.length === 0 ? (
            <div className="rounded-2xl bg-[#E3F3EA] p-6 text-center text-sm font-bold text-[#27734D] border border-[#27734D]/25">
              جميع الطلبة مسددون لاشتراك هذا الشهر!
            </div>
          ) : (
            <div className="space-y-2.5">
              {unpaidStudents.map((s) => {
                const reminderUrl = buildWhatsAppLink(
                  s.parent_whatsapp,
                  `السلام عليكم ولي أمر الطالب/ة ${s.full_name}، تذكير لطيف بسداد اشتراك شهر ${formatBillingMonthArabic(billingMonth)} (${s.locked_monthly_price} ج.م) — ميس أميرة.`
                );
                return (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-[#2B2D5C]">
                        {s.full_name}
                      </p>
                      <p className="text-xs text-[#484A7A]">
                        {s.package_name} · {s.group_name} ·{" "}
                        <span className="font-bold text-[#A34800]">
                          {formatEGP(s.locked_monthly_price)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={reminderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-[#E3F3EA] px-3 py-2 text-xs font-bold text-[#27734D]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>تذكير</span>
                      </a>
                      <Link
                        href={`/dashboard/payments/new?student=${s.id}`}
                        className="rounded-xl bg-[#FF8A1F] px-3.5 py-2 text-xs font-bold text-[#2B2D5C]"
                      >
                        تسجيل دفع
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
