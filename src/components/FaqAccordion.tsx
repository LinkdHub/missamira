"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { toArabicDigits } from "@/lib/format";
import { MISS_AMIRA_PHONE_DISPLAY } from "@/lib/whatsapp";
import type { PackageRow } from "@/types/database";

interface FaqAccordionProps {
  packages: PackageRow[];
}

function buildFaqItems(packages: PackageRow[]) {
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
      sessionsAnswer = packages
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

export function FaqAccordion({ packages }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqItems = buildFaqItems(packages);

  return (
    <div className="space-y-2.5">
      {faqItems.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="rounded-2xl bg-[#FAF9FD] border border-[#E7E3F2] overflow-hidden transition-colors"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-right"
            >
              <span className="font-display text-sm font-bold text-[#2B2D5C]">
                {item.q}
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEEAF5] text-[#2B2D5C]">
                {isOpen ? (
                  <Minus className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-[#EEEAF5] px-4 py-3 text-xs sm:text-sm leading-relaxed text-[#484A7A] bg-[#FAF9FD]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
