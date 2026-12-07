"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "ما الصفوف المتاحة؟",
    a: "متاح حالياً مجموعات للصف السادس الابتدائي والصف الثالث الإعدادي.",
  },
  {
    q: "كم عدد أيام الدراسة؟",
    a: "٣ أيام أسبوعياً في مجموعات منتظمة حسب الجدول المحدد لكل صف.",
  },
  {
    q: "ما قيمة الاشتراك؟",
    a: "٣٥٠ جنيه شهرياً للصف السادس الابتدائي، و٥٠٠ جنيه شهرياً للصف الثالث الإعدادي.",
  },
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
    a: "من خلال ملء استمارة التسجيل على الموقع أو التواصل عبر واتساب على 0100 524 3695 لتحديد المجموعة المناسبة.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-2.5">
      {FAQ_ITEMS.map((item, idx) => {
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
