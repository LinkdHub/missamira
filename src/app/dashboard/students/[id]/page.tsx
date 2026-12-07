import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MessageCircle,
  Wallet,
  CheckCircle2,
  XCircle,
  Award,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  formatBillingMonthArabic,
  formatEGP,
  getCurrentBillingMonth,
  toArabicDigits,
} from "@/lib/format";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isSupabaseConfigured()) notFound();

  const supabase = await createClient();
  const billingMonth = getCurrentBillingMonth();

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .single();

  if (!student) notFound();

  const [
    { data: pkg },
    { data: grp },
    { data: attendanceRows },
    { data: gradeRows },
    { data: paymentRow },
    { data: groupStudents },
  ] = await Promise.all([
    supabase.from("packages").select("*").eq("id", student.package_id).single(),
    supabase.from("groups").select("*").eq("id", student.group_id).single(),
    supabase
      .from("attendance")
      .select("*")
      .eq("student_id", student.id)
      .order("session_date", { ascending: false })
      .limit(10),
    supabase
      .from("grades")
      .select("id, score, assessment_id, assessments(title, max_score, assessment_date)")
      .eq("student_id", student.id)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("payments")
      .select("*")
      .eq("student_id", student.id)
      .eq("billing_month", billingMonth)
      .maybeSingle(),
    supabase
      .from("students")
      .select("id")
      .eq("group_id", student.group_id)
      .eq("is_active", true),
  ]);

  const attList = attendanceRows ?? [];
  const presentCount = attList.filter((a) => a.status === "present").length;
  const attPct =
    attList.length > 0 ? Math.round((presentCount / attList.length) * 100) : 100;

  type GradeJoined = {
    id: string;
    score: number;
    assessment_id: string;
    assessments:
      | { title: string; max_score: number; assessment_date: string }
      | { title: string; max_score: number; assessment_date: string }[]
      | null;
  };

  const gradesNormalized = ((gradeRows ?? []) as unknown as GradeJoined[]).map(
    (g) => {
      const a = Array.isArray(g.assessments)
        ? g.assessments[0]
        : g.assessments;
      return {
        id: g.id,
        score: Number(g.score),
        title: a?.title ?? "تقييم",
        max_score: a?.max_score ?? 10,
        assessment_date: a?.assessment_date ?? "",
      };
    }
  );

  const avgGradePct =
    gradesNormalized.length > 0
      ? Math.round(
          gradesNormalized.reduce(
            (sum, g) => sum + (g.score / g.max_score) * 100,
            0
          ) / gradesNormalized.length
        )
      : 0;

  // Compute rank among group peers
  let rankLabel = "—";
  if (groupStudents && groupStudents.length > 0 && gradesNormalized.length > 0) {
    const peerIds = groupStudents.map((gs) => gs.id);
    const { data: peerGrades } = await supabase
      .from("grades")
      .select("student_id, score, assessments(max_score)")
      .in("student_id", peerIds);

    const peerAvg = new Map<string, number[]>();
    for (const pg of (peerGrades ?? []) as unknown as {
      student_id: string;
      score: number;
      assessments: { max_score: number } | { max_score: number }[] | null;
    }[]) {
      const a = Array.isArray(pg.assessments)
        ? pg.assessments[0]
        : pg.assessments;
      const max = a?.max_score ?? 10;
      const arr = peerAvg.get(pg.student_id) ?? [];
      arr.push((Number(pg.score) / max) * 100);
      peerAvg.set(pg.student_id, arr);
    }

    const sorted = Array.from(peerAvg.entries())
      .map(([sid, arr]) => ({
        sid,
        avg: arr.reduce((x, y) => x + y, 0) / arr.length,
      }))
      .sort((a, b) => b.avg - a.avg);

    const idx = sorted.findIndex((x) => x.sid === student.id);
    if (idx >= 0) {
      rankLabel = `${toArabicDigits(idx + 1)} / ${toArabicDigits(sorted.length)}`;
    }
  }

  const waLink = buildWhatsAppLink(
    student.parent_whatsapp,
    `السلام عليكم ولي أمر الطالب/ة ${student.full_name}، تحياتي — ميس أميرة.`
  );

  return (
    <DashboardShell
      title="ملف الطالب"
      backHref="/dashboard/students"
      backLabel="الطلبة"
    >
      <div className="space-y-5">
        {/* Student Header Card */}
        <div className="rounded-3xl bg-[#2B2D5C] p-6 text-[#F7F6FC] space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-extrabold">
                {student.full_name}
              </h1>
              <p className="text-xs text-[#C5C2DF] mt-1">
                {pkg?.name ?? ""} · {grp?.name ?? ""} ({grp?.schedule_label ?? ""})
              </p>
              <p className="text-xs text-[#9C9EC4] mt-1" dir="ltr">
                {student.parent_whatsapp}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                paymentRow
                  ? "bg-[#27734D] text-[#F7F6FC]"
                  : "bg-[#FFEAD6] text-[#A34800]"
              }`}
            >
              {paymentRow
                ? `مدفوع (${formatBillingMonthArabic(billingMonth)})`
                : `لم يدفع (${formatBillingMonthArabic(billingMonth)})`}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <div className="rounded-2xl bg-[#35386E] p-3 text-center">
              <p className="font-display text-lg font-extrabold text-[#FF8A1F]">
                {toArabicDigits(attPct)}٪
              </p>
              <p className="text-[11px] text-[#C5C2DF]">نسبة الحضور</p>
            </div>
            <div className="rounded-2xl bg-[#35386E] p-3 text-center">
              <p className="font-display text-lg font-extrabold text-[#FF8A1F]">
                {gradesNormalized.length > 0
                  ? `${toArabicDigits(avgGradePct)}٪`
                  : "—"}
              </p>
              <p className="text-[11px] text-[#C5C2DF]">متوسط الدرجات</p>
            </div>
            <div className="rounded-2xl bg-[#35386E] p-3 text-center">
              <p className="font-display text-lg font-extrabold text-[#FF8A1F]">
                {rankLabel}
              </p>
              <p className="text-[11px] text-[#C5C2DF]">الترتيب بالمجموعة</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href={`/dashboard/payments/new?student=${student.id}`}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#FF8A1F] px-5 py-3.5 text-sm font-bold text-[#2B2D5C] shadow-sm hover:opacity-95"
          >
            <Wallet className="h-4 w-4" />
            <span>
              تسجيل دفعة اشتراك ({formatEGP(student.locked_monthly_price)})
            </span>
          </Link>

          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#27734D] px-5 py-3.5 text-sm font-bold text-[#F7F6FC] shadow-sm hover:opacity-95"
          >
            <MessageCircle className="h-4 w-4" />
            <span>تواصل واتساب مع ولي الأمر</span>
          </a>
        </div>

        {/* Recent Grades */}
        <section className="rounded-3xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] space-y-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[#A34800]" />
            <h2 className="font-display text-base font-bold text-[#2B2D5C]">
              آخر الدرجات والتقييمات
            </h2>
          </div>

          {gradesNormalized.length === 0 ? (
            <p className="text-xs text-[#484A7A]">
              لا توجد درجات مسجلة لهذا الطالب بعد.
            </p>
          ) : (
            <div className="divide-y divide-[#EEEAF5]">
              {gradesNormalized.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between py-2.5 text-xs sm:text-sm"
                >
                  <div>
                    <p className="font-bold text-[#2B2D5C]">{g.title}</p>
                    <p className="text-[11px] text-[#484A7A]">
                      {g.assessment_date}
                    </p>
                  </div>
                  <span className="font-display font-extrabold text-[#2B2D5C]">
                    {toArabicDigits(g.score)} / {toArabicDigits(g.max_score)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Attendance */}
        <section className="rounded-3xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] space-y-3">
          <h2 className="font-display text-base font-bold text-[#2B2D5C]">
            سجل الحضور الأخير
          </h2>
          {attList.length === 0 ? (
            <p className="text-xs text-[#484A7A]">
              لا يوجد سجل حضور مسجل بعد.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {attList.map((a) => (
                <div
                  key={a.id}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold ${
                    a.status === "present"
                      ? "bg-[#E3F3EA] text-[#27734D]"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  <span dir="ltr">{a.session_date}</span>
                  {a.status === "present" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
