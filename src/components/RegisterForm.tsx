"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageCircle,
  ArrowLeft,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { ConfettiBurst } from "@/components/motion/ConfettiBurst";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  buildRegistrationConfirmMessage,
  buildWhatsAppLink,
  MISS_AMIRA_WHATSAPP,
} from "@/lib/whatsapp";
import { toArabicDigits } from "@/lib/format";
import type { PackageRow } from "@/types/database";

interface RegisterFormProps {
  packages: PackageRow[];
  initialPackageId?: string;
}

export function RegisterForm({
  packages,
  initialPackageId,
}: RegisterFormProps) {
  const defaultPkg =
    packages.find((p) => p.id === initialPackageId)?.id ??
    packages[0]?.id ??
    "";

  const [selectedPkgId, setSelectedPkgId] = useState<string>(defaultPkg);
  const [studentName, setStudentName] = useState("");
  const [parentWhatsapp, setParentWhatsapp] = useState("");
  const [previousScore, setPreviousScore] = useState("");
  const [notes, setNotes] = useState("");
  const [agreed, setAgreed] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const selectedPkg = packages.find((p) => p.id === selectedPkgId);

  const whatsappUrl = buildWhatsAppLink(
    MISS_AMIRA_WHATSAPP,
    buildRegistrationConfirmMessage({
      studentName: studentName.trim() || "غير محدد",
      gradeName: selectedPkg?.name || "غير محدد",
      parentWhatsapp: parentWhatsapp.trim() || "غير محدد",
      previousScore: previousScore.trim() || undefined,
      notes: notes.trim() || undefined,
    })
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedPkgId || !packages.some((p) => p.id === selectedPkgId)) {
      setError("يرجى اختيار الصف الدراسي.");
      return;
    }
    const cleanName = studentName.trim();
    if (cleanName.length < 4 || cleanName.length > 100) {
      setError("يرجى كتابة اسم الطالب رباعي بشكل صحيح (بحد أقصى ١٠٠ حرف).");
      return;
    }
    const cleanPhone = parentWhatsapp.replace(/\s+/g, "");
    if (!/^01[0125][0-9]{8}$/.test(cleanPhone)) {
      setError("يرجى إدخال رقم واتساب مصري صحيح يبدأ بـ 01 (11 رقماً).");
      return;
    }
    const cleanScore = previousScore.trim();
    if (cleanScore.length > 50) {
      setError("الدرجة السابقة يجب ألا تتجاوز ٥٠ حرفاً.");
      return;
    }
    const cleanNotes = notes.trim();
    if (cleanNotes.length > 500) {
      setError("الملاحظات يجب ألا تتجاوز ٥٠٠ حرف.");
      return;
    }
    if (!agreed) {
      setError("يرجى الموافقة على سياسة الخصوصية وشروط الاشتراك الشهري.");
      return;
    }

    setSubmitting(true);
    try {
      if (!isSupabaseConfigured()) {
        setError(
          "قاعدة البيانات غير متصلة حالياً. يمكنك إكمال التسجيل مباشرة عبر واتساب بالزر أدناه."
        );
        setSubmitting(false);
        return;
      }

      const supabase = createClient();
      const { error: insertError } = await supabase
        .from("registration_requests")
        .insert({
          student_name: cleanName,
          parent_whatsapp: cleanPhone,
          package_id: selectedPkgId,
          previous_score: cleanScore || null,
          notes: cleanNotes || null,
          status: "pending",
          assigned_group_id: null,
        });

      if (insertError) {
        setError("حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى أو التسجيل عبر واتساب.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
    } catch {
      setError("تعذر الاتصال بالخادم. يمكنك إكمال التسجيل عبر واتساب.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="animate-pop relative overflow-hidden rounded-3xl bg-[#FAF9FD] p-6 sm:p-8 border border-[#C5C2DF] shadow-md text-center space-y-5">
        <ConfettiBurst />
        <div className="animate-check-pop mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E3F3EA] text-[#27734D]">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <div
          className="animate-rise space-y-2"
          style={{ animationDelay: "180ms" }}
        >
          <h2 className="font-display text-xl font-extrabold text-[#2B2D5C]">
            تم استلام طلب التسجيل بنجاح!
          </h2>
          <p className="text-sm text-[#484A7A] leading-relaxed">
            شكراً لتسجيل{" "}
            <span className="font-bold text-[#2B2D5C]">{studentName}</span> في{" "}
            <span className="font-bold text-[#A34800]">
              {selectedPkg?.name}
            </span>
            . ستقوم ميس أميرة بمراجعة الطلب وتأكيد المجموعة والموعد عبر واتساب
            خلال ٢٤ ساعة.
          </p>
        </div>
        <div
          className="animate-rise flex flex-col sm:flex-row gap-3 pt-2"
          style={{ animationDelay: "300ms" }}
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press flex-1 flex items-center justify-center gap-2 rounded-2xl bg-[#27734D] px-5 py-3.5 text-sm font-bold text-[#F7F6FC] hover:opacity-95"
          >
            <MessageCircle className="h-4 w-4" />
            <span>إرسال نسخة عبر واتساب</span>
          </a>
          <Link
            href="/"
            className="btn-press flex-1 flex items-center justify-center rounded-2xl bg-[#EEEAF5] px-5 py-3.5 text-sm font-bold text-[#2B2D5C] hover:bg-[#D8D3E6]"
          >
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Package Selection */}
      <div className="space-y-2.5">
        <label className="block font-display text-sm font-bold text-[#2B2D5C]">
          الصف الدراسي
        </label>
        {packages.length === 0 ? (
          <div className="rounded-2xl bg-[#EEEAF5] p-4 text-xs font-semibold text-[#484A7A] border border-[#C5C2DF]">
            لا توجد صفوف متاحة للتسجيل حالياً. يمكنك التواصل معنا مباشرة عبر واتساب أدناه.
          </div>
        ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {packages.map((pkg) => {
            const active = pkg.id === selectedPkgId;
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedPkgId(pkg.id)}
                className={`btn-press flex items-center justify-between gap-3 rounded-2xl p-4 text-right border-2 transition-all ${
                  active
                    ? "bg-[#FAF9FD] border-[#FF8A1F] shadow-sm"
                    : "bg-[#EEEAF5] border-transparent hover:border-[#C5C2DF] hover:-translate-y-0.5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 ${
                      active ? "border-[#FF8A1F]" : "border-[#9C9EC4]"
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full bg-[#FF8A1F] transition-transform duration-200 ${
                        active ? "scale-100" : "scale-0"
                      }`}
                      style={{ transitionTimingFunction: "var(--ease-spring)" }}
                    />
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-[#2B2D5C]">
                      {pkg.name}
                    </p>
                    <p className="text-[11px] text-[#484A7A]">
                      {toArabicDigits(pkg.sessions_per_week)} أيام أسبوعياً ·
                      مجموعات
                    </p>
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <span className="font-display text-lg font-extrabold text-[#A34800]">
                    {toArabicDigits(pkg.monthly_price)}
                  </span>
                  <span className="block text-[10px] text-[#484A7A]">
                    جنيه / شهرياً
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        )}
      </div>

      {/* Student Name */}
      <div className="space-y-1.5">
        <label
          htmlFor="studentName"
          className="block font-display text-sm font-bold text-[#2B2D5C]"
        >
          اسم الطالب
        </label>
        <input
          id="studentName"
          type="text"
          required
          minLength={4}
          maxLength={100}
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="اسم الطالب رباعي"
          className="w-full rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] px-4 py-3 text-sm text-[#2B2D5C] placeholder:text-[#9C9EC4] transition-all duration-200 hover:border-[#9C9EC4] focus:border-[#FF8A1F] focus:ring-4 focus:ring-[#FF8A1F]/15 focus:outline-none"
        />
      </div>

      {/* Parent WhatsApp */}
      <div className="space-y-1.5">
        <label
          htmlFor="parentWhatsapp"
          className="block font-display text-sm font-bold text-[#2B2D5C]"
        >
          رقم واتساب ولي الأمر
        </label>
        <input
          id="parentWhatsapp"
          type="tel"
          required
          dir="ltr"
          value={parentWhatsapp}
          onChange={(e) => setParentWhatsapp(e.target.value)}
          placeholder="01XXXXXXXXX"
          className="w-full rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] px-4 py-3 text-sm text-right text-[#2B2D5C] placeholder:text-[#9C9EC4] transition-all duration-200 hover:border-[#9C9EC4] focus:border-[#FF8A1F] focus:ring-4 focus:ring-[#FF8A1F]/15 focus:outline-none"
        />
      </div>

      {/* Previous Score (Optional) */}
      <div className="space-y-1.5">
        <label
          htmlFor="previousScore"
          className="block font-display text-sm font-bold text-[#2B2D5C]"
        >
          الدرجة السابقة (اختياري)
        </label>
        <input
          id="previousScore"
          type="text"
          maxLength={50}
          value={previousScore}
          onChange={(e) => setPreviousScore(e.target.value)}
          placeholder="مثال: ٨٥٪"
          className="w-full rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] px-4 py-3 text-sm text-[#2B2D5C] placeholder:text-[#9C9EC4] transition-all duration-200 hover:border-[#9C9EC4] focus:border-[#FF8A1F] focus:ring-4 focus:ring-[#FF8A1F]/15 focus:outline-none"
        />
      </div>

      {/* Notes (Optional) */}
      <div className="space-y-1.5">
        <label
          htmlFor="notes"
          className="block font-display text-sm font-bold text-[#2B2D5C]"
        >
          ملاحظات (اختياري)
        </label>
        <textarea
          id="notes"
          rows={3}
          maxLength={500}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="مستوى الطالب أو أي ملاحظات إضافية…"
          className="w-full rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] px-4 py-3 text-sm text-[#2B2D5C] placeholder:text-[#9C9EC4] transition-all duration-200 hover:border-[#9C9EC4] focus:border-[#FF8A1F] focus:ring-4 focus:ring-[#FF8A1F]/15 focus:outline-none resize-none"
        />
      </div>

      {/* Terms Checkbox */}
      <label className="flex items-start gap-3 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-[#C5C2DF] accent-[#FF8A1F]"
        />
        <span className="text-xs font-medium text-[#35386E]">
          أوافق على سياسة الخصوصية وشروط الاشتراك الشهري
        </span>
      </label>

      {/* Payment Summary Box */}
      <div className="rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] p-4 space-y-1">
        <p className="font-display text-xs font-bold text-[#2B2D5C]">
          ملخص الاشتراك
        </p>
        <p className="text-xs leading-relaxed text-[#484A7A]">
          اشتراك شهري — يُدفع حضورياً في أول حصة، والتأكيد يتم عبر واتساب بعد
          إرسال البيانات.
        </p>
      </div>

      {error && (
        <div
          key={error}
          role="alert"
          className="animate-shake flex items-start gap-2.5 rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Submit & WhatsApp Fallback */}
      <div className="space-y-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="group btn-press btn-shine flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF8A1F] px-6 py-3.5 text-sm font-bold text-[#2B2D5C] shadow-md hover:shadow-lg disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
        >
          <span>{submitting ? "جاري إرسال الطلب..." : "تأكيد التسجيل"}</span>
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          )}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-press flex w-full items-center justify-center gap-2 rounded-2xl bg-[#27734D] px-6 py-3.5 text-sm font-bold text-[#F7F6FC] shadow-sm hover:opacity-95"
        >
          <MessageCircle className="h-4 w-4" />
          <span>أو أكمل التسجيل عبر واتساب</span>
        </a>

        <p className="text-center text-[11px] text-[#484A7A]">
          سيتم إرسال البيانات إلى ميس أميرة لتأكيد الحجز — بدون أي دفع إلكتروني
        </p>
      </div>
    </form>
  );
}
