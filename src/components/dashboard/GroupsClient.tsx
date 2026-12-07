"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users, Clock, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toArabicDigits } from "@/lib/format";
import type { GroupRow, PackageRow } from "@/types/database";

interface GroupsClientProps {
  initialGroups: (GroupRow & { student_count: number })[];
  packages: PackageRow[];
}

export function GroupsClient({ initialGroups, packages }: GroupsClientProps) {
  const router = useRouter();
  const [groups, setGroups] = useState(initialGroups);
  const [pkgFilter, setPkgFilter] = useState<string>("all");
  const [showAdd, setShowAdd] = useState(false);

  const [newPkgId, setNewPkgId] = useState(packages[0]?.id ?? "");
  const [newName, setNewName] = useState("");
  const [newSchedule, setNewSchedule] = useState("");
  const [newCapacity, setNewCapacity] = useState("15");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pkgMap = new Map(packages.map((p) => [p.id, p.name]));

  const filtered =
    pkgFilter === "all"
      ? groups
      : groups.filter((g) => g.package_id === pkgFilter);

  async function handleAddGroup(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = newName.trim();
    const cleanSchedule = newSchedule.trim();
    if (
      !newPkgId ||
      !packages.some((p) => p.id === newPkgId) ||
      !cleanName ||
      cleanName.length > 100 ||
      !cleanSchedule ||
      cleanSchedule.length > 150
    ) {
      setError("يرجى ملء جميع الحقول المطلوبة بشكل صحيح.");
      return;
    }
    const capNum = Math.round(Number(newCapacity));
    if (!Number.isFinite(capNum) || capNum < 1 || capNum > 200) {
      setError("يرجى إدخال سعة صحيحة (١ إلى ٢٠٠).");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: insErr } = await supabase
        .from("groups")
        .insert({
          package_id: newPkgId,
          name: cleanName,
          schedule_label: cleanSchedule,
          capacity: capNum,
          is_active: true,
        })
        .select("*")
        .single();

      if (insErr || !data) {
        setError("تعذر إضافة المجموعة.");
        setSaving(false);
        return;
      }

      setGroups((prev) => [
        ...prev,
        { ...(data as GroupRow), student_count: 0 },
      ]);
      setNewName("");
      setNewSchedule("");
      setShowAdd(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2B2D5C]">
            المجموعات والمواعيد
          </h1>
          <p className="text-xs text-[#484A7A]">
            إدارة سعة المجموعات وجداول الحصص
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF8A1F] px-4 py-2.5 text-xs font-bold text-[#2B2D5C] shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>مجموعة جديدة</span>
        </button>
      </div>

      {/* Add Group Form */}
      {showAdd && (
        <form
          onSubmit={handleAddGroup}
          className="rounded-3xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] space-y-3"
        >
          <h2 className="font-display text-sm font-bold text-[#2B2D5C]">
            إضافة مجموعة جديدة
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={newPkgId}
              onChange={(e) => setNewPkgId(e.target.value)}
              className="rounded-xl bg-[#EEEAF5] border border-[#C5C2DF] px-3 py-2.5 text-xs font-bold text-[#2B2D5C]"
            >
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم المجموعة (مثال: مجموعة ج)"
              className="rounded-xl bg-[#EEEAF5] border border-[#C5C2DF] px-3 py-2.5 text-xs text-[#2B2D5C]"
            />
            <input
              type="text"
              required
              value={newSchedule}
              onChange={(e) => setNewSchedule(e.target.value)}
              placeholder="الموعد (مثال: السبت والاثنين · ٥:٠٠ م)"
              className="rounded-xl bg-[#EEEAF5] border border-[#C5C2DF] px-3 py-2.5 text-xs text-[#2B2D5C]"
            />
            <input
              type="number"
              min={1}
              required
              value={newCapacity}
              onChange={(e) => setNewCapacity(e.target.value)}
              placeholder="السعة"
              className="rounded-xl bg-[#EEEAF5] border border-[#C5C2DF] px-3 py-2.5 text-xs font-bold text-[#2B2D5C]"
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#2B2D5C] px-5 py-2.5 text-xs font-bold text-[#F7F6FC] cursor-pointer"
          >
            {saving ? "جاري الإضافة..." : "حفظ المجموعة"}
          </button>
        </form>
      )}

      {/* Package Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPkgFilter("all")}
          className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
            pkgFilter === "all"
              ? "bg-[#2B2D5C] text-[#F7F6FC]"
              : "bg-[#FAF9FD] text-[#35386E] border border-[#C5C2DF]"
          }`}
        >
          الكل
        </button>
        {packages.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPkgFilter(p.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              pkgFilter === p.id
                ? "bg-[#2B2D5C] text-[#F7F6FC]"
                : "bg-[#FAF9FD] text-[#35386E] border border-[#C5C2DF]"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Groups Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF9FD] p-8 text-center text-sm text-[#484A7A] border border-[#C5C2DF]">
          لا توجد مجموعات مطابقة.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((g) => {
            const seatsLeft = Math.max(0, g.capacity - g.student_count);
            return (
              <div
                key={g.id}
                className="rounded-2xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-[#A34800]">
                      {pkgMap.get(g.package_id) ?? ""}
                    </span>
                    <h3 className="font-display text-base font-extrabold text-[#2B2D5C]">
                      {g.name}
                    </h3>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      seatsLeft > 0
                        ? "bg-[#E3F3EA] text-[#27734D]"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {seatsLeft > 0
                      ? `متاح ${toArabicDigits(seatsLeft)} مقعد`
                      : "مكتملة"}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#484A7A]">
                  <Clock className="h-3.5 w-3.5 text-[#35386E]" />
                  <span>{g.schedule_label}</span>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs font-bold text-[#2B2D5C]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#35386E]" />
                    <span>
                      {toArabicDigits(g.student_count)} /{" "}
                      {toArabicDigits(g.capacity)} طالب
                    </span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
