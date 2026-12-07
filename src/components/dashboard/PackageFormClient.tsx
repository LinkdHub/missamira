"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { revalidatePackagesCache } from "@/app/actions/revalidate";
import type { PackageRow } from "@/types/database";

interface PackageFormClientProps {
  initialPackage: PackageRow | null;
}

export function PackageFormClient({ initialPackage }: PackageFormClientProps) {
  const router = useRouter();
  const isNew = !initialPackage;

  const [name, setName] = useState(initialPackage?.name ?? "");
  const [subtitle, setSubtitle] = useState(initialPackage?.subtitle ?? "");
  const [monthlyPrice, setMonthlyPrice] = useState(
    String(initialPackage?.monthly_price ?? 350)
  );
  const [sessionsPerWeek, setSessionsPerWeek] = useState(
    String(initialPackage?.sessions_per_week ?? 3)
  );
  const [featuresText, setFeaturesText] = useState(
    (initialPackage?.features ?? [
      "حصص أسبوعية منتظمة",
      "شرح ومراجعة",
      "واجبات ومتابعة",
      "ملخصات وتقييمات",
    ]).join("\n")
  );
  const [isActive, setIsActive] = useState(initialPackage?.is_active ?? true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName || cleanName.length > 100) {
      setError("يرجى إدخال اسم الباقة / الصف (بحد أقصى ١٠٠ حرف).");
      return;
    }
    const priceNum = Math.round(Number(monthlyPrice));
    if (!Number.isFinite(priceNum) || priceNum < 0 || priceNum > 100000) {
      setError("يرجى إدخال سعر شهري صحيح.");
      return;
    }
    const sessionsNum = Math.round(Number(sessionsPerWeek));
    if (!Number.isFinite(sessionsNum) || sessionsNum < 1 || sessionsNum > 14) {
      setError("يرجى إدخال عدد حصص أسبوعية صحيح (١ إلى ١٤).");
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      name: cleanName,
      subtitle: subtitle.trim().slice(0, 150),
      monthly_price: priceNum,
      sessions_per_week: sessionsNum,
      features: featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20),
      is_active: isActive,
    };

    try {
      const supabase = createClient();
      if (isNew) {
        const { error: insErr } = await supabase
          .from("packages")
          .insert(payload);
        if (insErr) {
          setError("تعذر إنشاء الباقة.");
          setSaving(false);
          return;
        }
      } else {
        const { error: updErr } = await supabase
          .from("packages")
          .update(payload)
          .eq("id", initialPackage.id);
        if (updErr) {
          setError("تعذر تحديث الباقة.");
          setSaving(false);
          return;
        }
      }

      await revalidatePackagesCache();
      router.push("/dashboard/packages");
      router.refresh();
    } catch {
      setError("حدث خطأ غير متوقع.");
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-[#FAF9FD] p-5 sm:p-6 border border-[#C5C2DF] space-y-4"
    >
      <h1 className="font-display text-xl font-extrabold text-[#2B2D5C]">
        {isNew ? "إضافة باقة جديدة" : `تعديل: ${initialPackage.name}`}
      </h1>

      <div className="space-y-1.5">
        <label className="block font-display text-xs font-bold text-[#2B2D5C]">
          اسم الباقة / الصف الدراسي
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="مثال: الصف السادس الابتدائي"
          className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm text-[#2B2D5C]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block font-display text-xs font-bold text-[#2B2D5C]">
          وصف مختصر
        </label>
        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="مثال: تأسيس وبناء الفهم"
          className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm text-[#2B2D5C]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block font-display text-xs font-bold text-[#2B2D5C]">
            السعر الشهري (ج.م)
          </label>
          <input
            type="number"
            min={0}
            required
            value={monthlyPrice}
            onChange={(e) => setMonthlyPrice(e.target.value)}
            className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm font-bold text-[#2B2D5C]"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block font-display text-xs font-bold text-[#2B2D5C]">
            الحصص أسبوعياً
          </label>
          <input
            type="number"
            min={1}
            required
            value={sessionsPerWeek}
            onChange={(e) => setSessionsPerWeek(e.target.value)}
            className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm font-bold text-[#2B2D5C]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block font-display text-xs font-bold text-[#2B2D5C]">
          المزايا (كل ميزة في سطر)
        </label>
        <textarea
          rows={4}
          value={featuresText}
          onChange={(e) => setFeaturesText(e.target.value)}
          className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm text-[#2B2D5C]"
        />
      </div>

      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded accent-[#FF8A1F]"
        />
        <span className="text-xs font-bold text-[#2B2D5C]">
          الباقة متاحة للتسجيل على الموقع العام
        </span>
      </label>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF8A1F] py-3.5 text-sm font-bold text-[#2B2D5C] shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "جاري الحفظ..." : "حفظ الباقة"}</span>
      </button>
    </form>
  );
}
