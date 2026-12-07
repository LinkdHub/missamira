"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save, MessageCircle, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  formatBillingMonthArabic,
  getCurrentBillingMonth,
  getPaymentMethodLabel,
  getRecentBillingMonths,
} from "@/lib/format";
import { buildPaymentReceiptLink } from "@/lib/whatsapp";
import type { PaymentMethod, StudentRow } from "@/types/database";

interface PaymentFormClientProps {
  students: StudentRow[];
  initialStudentId?: string;
}

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "نقدي (في الحصة)" },
  { value: "vodafone_cash", label: "فودافون كاش" },
  { value: "instapay", label: "إنستاباي" },
];

export function PaymentFormClient({
  students,
  initialStudentId,
}: PaymentFormClientProps) {
  const router = useRouter();
  const months = getRecentBillingMonths(6);

  const [studentId, setStudentId] = useState<string>(
    students.find((s) => s.id === initialStudentId)?.id ??
      students[0]?.id ??
      ""
  );
  const [billingMonth, setBillingMonth] = useState<string>(
    getCurrentBillingMonth()
  );
  const selectedStudent = students.find((s) => s.id === studentId);

  const [amount, setAmount] = useState<string>(
    selectedStudent ? String(selectedStudent.locked_monthly_price) : ""
  );
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedReceiptUrl, setSavedReceiptUrl] = useState<string | null>(null);

  useEffect(() => {
    if (selectedStudent) {
      setAmount(String(selectedStudent.locked_monthly_price));
    }
  }, [selectedStudent]);

  async function savePayment(sendWhatsAppAfter: boolean) {
    if (!selectedStudent) {
      setError("يرجى اختيار الطالب.");
      return;
    }
    const numAmount = Math.round(Number(amount));
    if (!Number.isFinite(numAmount) || numAmount < 0 || numAmount > 100000) {
      setError("يرجى إدخال مبلغ صحيح.");
      return;
    }
    if (!/^\d{4}-\d{2}$/.test(billingMonth)) {
      setError("صيغة الشهر غير صحيحة.");
      return;
    }

    setSaving(true);
    setError(null);
    setSavedReceiptUrl(null);

    try {
      const supabase = createClient();
      const { error: upErr } = await supabase.from("payments").upsert(
        {
          student_id: selectedStudent.id,
          billing_month: billingMonth,
          amount: numAmount,
          method,
          notes: notes.trim() || null,
          paid_at: new Date().toISOString(),
        },
        { onConflict: "student_id,billing_month" }
      );

      if (upErr) {
        setError("تعذر حفظ الدفعة. يرجى المحاولة مرة أخرى.");
        setSaving(false);
        return;
      }

      const receiptUrl = buildPaymentReceiptLink({
        parentWhatsapp: selectedStudent.parent_whatsapp,
        studentName: selectedStudent.full_name,
        monthLabel: formatBillingMonthArabic(billingMonth),
        amount: numAmount,
        methodLabel: getPaymentMethodLabel(method),
      });

      setSavedReceiptUrl(receiptUrl);
      router.refresh();

      if (sendWhatsAppAfter) {
        window.open(receiptUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("حدث خطأ أثناء الحفظ.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2B2D5C]">
          تسجيل دفعة اشتراك
        </h1>
        <p className="text-xs text-[#484A7A]">
          يتم ملء المبلغ تلقائياً حسب السعر المثبت للطالب وقت اشتراكه
        </p>
      </div>

      <div className="rounded-3xl bg-[#FAF9FD] p-5 sm:p-6 border border-[#C5C2DF] space-y-4">
        {/* Student */}
        <div className="space-y-1.5">
          <label className="block font-display text-xs font-bold text-[#2B2D5C]">
            الطالب
          </label>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm font-bold text-[#2B2D5C]"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name} ({s.locked_monthly_price} ج.م)
              </option>
            ))}
          </select>
        </div>

        {/* Billing Month */}
        <div className="space-y-1.5">
          <label className="block font-display text-xs font-bold text-[#2B2D5C]">
            الشهر المستحق
          </label>
          <select
            value={billingMonth}
            onChange={(e) => setBillingMonth(e.target.value)}
            className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm font-bold text-[#2B2D5C]"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* Amount */}
        <div className="space-y-1.5">
          <label className="block font-display text-xs font-bold text-[#2B2D5C]">
            المبلغ المدفوع (ج.م)
          </label>
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm font-bold text-[#2B2D5C]"
          />
        </div>

        {/* Payment Method */}
        <div className="space-y-1.5">
          <label className="block font-display text-xs font-bold text-[#2B2D5C]">
            طريقة الدفع
          </label>
          <div className="grid grid-cols-3 gap-2">
            {METHODS.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMethod(m.value)}
                className={`rounded-xl py-2.5 px-2 text-xs font-bold border transition-colors cursor-pointer ${
                  method === m.value
                    ? "bg-[#2B2D5C] text-[#F7F6FC] border-[#2B2D5C]"
                    : "bg-[#EEEAF5] text-[#2B2D5C] border-transparent"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label className="block font-display text-xs font-bold text-[#2B2D5C]">
            ملاحظة (اختياري)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="أي ملاحظات إضافية..."
            className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm text-[#2B2D5C]"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {savedReceiptUrl && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#E3F3EA] border border-[#27734D]/25 p-3 text-xs font-bold text-[#27734D]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>تم تسجيل الدفعة بنجاح!</span>
            </div>
            <a
              href={savedReceiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              فتح الإيصال
            </a>
          </div>
        )}

        <div className="grid gap-2.5 sm:grid-cols-2 pt-2">
          <button
            type="button"
            disabled={saving || students.length === 0}
            onClick={() => savePayment(false)}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#FF8A1F] py-3.5 text-sm font-bold text-[#2B2D5C] hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "جاري الحفظ..." : "حفظ الدفعة"}</span>
          </button>

          <button
            type="button"
            disabled={saving || students.length === 0}
            onClick={() => savePayment(true)}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#27734D] py-3.5 text-sm font-bold text-[#F7F6FC] hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
            <span>حفظ وإرسال إيصال واتساب</span>
          </button>
        </div>
      </div>
    </div>
  );
}
