import { toArabicDigits } from "@/lib/format";
import { MISS_AMIRA_PHONE_DISPLAY } from "@/lib/whatsapp";
import type { PackageRow } from "@/types/database";

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * Builds FAQ items from active packages so both the UI accordion and FAQPage JSON-LD stay in sync.
 */
export function buildFaqItems(packages: PackageRow[]): FaqItem[] {
  const gradesAnswer =
    packages.length > 0
      ? `متاح حالياً مجموعات لـ ${packages.map((p) => p.name).join(" و")}.`
      : "يرجى التواصل معنا عبر واتساب لمعرفة الصفوف المتاحة حالياً.";

  const uniqueSessions = Array.from(
    new Set(packages.map((p) => p.sessions_per_week))
  );
  let sessionsAnswer =
    "يتم تحديد عدد الحصص الأسبوعية وفق الجدول المحدد لكل صف.";
  if (packages.length > 0) {
    if (uniqueSessions.length === 1) {
      sessionsAnswer = `${toArabicDigits(uniqueSessions[0])} أيام أسبوعياً في مجموعات منتظمة حسب الجدول المحدد لكل صف.`;
    } else {
      sessionsAnswer =
        packages
          .map(
            (p) =>
              `${p.name}: ${toArabicDigits(p.sessions_per_week)} حصص أسبوعياً`
          )
          .join("، ") + ".";
    }
  }

  const pricingAnswer =
    packages.length > 0
      ? packages
          .map(
            (p) =>
              `${toArabicDigits(p.monthly_price)} جنيه شهرياً لـ ${p.name}`
          )
          .join("، ") + "."
      : "يتم تحديد قيمة الاشتراك الشهري حسب الصف الدراسي، تواصل معنا لمعرفة التفاصيل.";

  return [
    { q: "ما الصفوف المتاحة؟", a: gradesAnswer },
    { q: "كم عدد أيام الدراسة؟", a: sessionsAnswer },
    { q: "ما قيمة الاشتراك؟", a: pricingAnswer },
    {
      q: "هل الدفع شهري أم لكل حصة؟",
      a: "الاشتراك شهري ويُدفع حضورياً في أول حصة من كل شهر.",
    },
    {
      q: "هل توجد امتحانات إلكترونية؟",
      a: "حالياً كل التقييمات والامتحانات ورقية في بداية الحصة وبعد كل وحدة لقياس مستوى الفهم بدقة.",
    },
    {
      q: "هل يوجد واجب منزلي؟",
      a: "نعم، يتم تحديد واجب منزلي بعد كل درس لتثبيت المعلومة، ويتم تسليمه وتصحيحه في الحصة التالية.",
    },
    {
      q: "هل توجد متابعة عن بُعد؟",
      a: "نعم، توجد متابعة مستمرة مع ولي الأمر عبر واتساب لإبلاغه بمستوى الطالب والحضور والدرجات.",
    },
    {
      q: "هل يتم توفير الكتاب والملخصات؟",
      a: "نعم، يتم توفير الكتاب الدراسي بالإضافة إلى ملخصات الدروس والوحدات وملف PDF للتقييمات.",
    },
    {
      q: "كيف يتم تأكيد الحجز؟",
      a: `من خلال ملء استمارة التسجيل على الموقع أو التواصل عبر واتساب على ${MISS_AMIRA_PHONE_DISPLAY} لتحديد المجموعة المناسبة.`,
    },
  ];
}
