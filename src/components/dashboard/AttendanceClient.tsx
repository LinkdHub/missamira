"use client";

import { useState, useMemo, useEffect } from "react";
import {
  CheckCircle2,
  XCircle,
  MessageCircle,
  Save,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { getTodayISO, toArabicDigits } from "@/lib/format";
import type {
  AttendanceRow,
  AttendanceStatus,
  GroupRow,
  PackageRow,
  StudentRow,
} from "@/types/database";

interface AttendanceClientProps {
  groups: GroupRow[];
  packages: PackageRow[];
  students: StudentRow[];
  initialAttendance: AttendanceRow[];
  initialGroupId?: string;
}

export function AttendanceClient({
  groups,
  packages,
  students,
  initialAttendance,
  initialGroupId,
}: AttendanceClientProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    groups.find((g) => g.id === initialGroupId)?.id ?? groups[0]?.id ?? ""
  );
  const [sessionDate, setSessionDate] = useState<string>(getTodayISO());
  const [attendanceRecords, setAttendanceRecords] =
    useState<AttendanceRow[]>(initialAttendance);
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>(
    {}
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pkgMap = useMemo(
    () => new Map(packages.map((p) => [p.id, p.name])),
    [packages]
  );

  const groupStudents = useMemo(
    () => students.filter((s) => s.group_id === selectedGroupId),
    [students, selectedGroupId]
  );

  // Sync statusMap when group or date changes
  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    for (const s of groupStudents) {
      const existing = attendanceRecords.find(
        (a) => a.student_id === s.id && a.session_date === sessionDate
      );
      next[s.id] = existing?.status ?? "present";
    }
    setStatusMap(next);
    setSavedMsg(null);
    setError(null);
  }, [selectedGroupId, sessionDate, groupStudents, attendanceRecords]);

  // Fetch attendance for selected date if changed
  async function handleDateChange(newDate: string) {
    setSessionDate(newDate);
    const supabase = createClient();
    const { data } = await supabase
      .from("attendance")
      .select("*")
      .eq("session_date", newDate);
    if (data) {
      setAttendanceRecords((prev) => {
        const filtered = prev.filter((p) => p.session_date !== newDate);
        return [...filtered, ...(data as AttendanceRow[])];
      });
    }
  }

  function toggleStudent(studentId: string) {
    setStatusMap((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === "absent" ? "present" : "absent",
    }));
    setSavedMsg(null);
  }

  function markAll(status: AttendanceStatus) {
    const next: Record<string, AttendanceStatus> = {};
    for (const s of groupStudents) next[s.id] = status;
    setStatusMap(next);
    setSavedMsg(null);
  }

  const presentCount = groupStudents.filter(
    (s) => (statusMap[s.id] ?? "present") === "present"
  ).length;
  const absentCount = groupStudents.length - presentCount;

  async function handleSave() {
    if (!selectedGroupId || groupStudents.length === 0) return;
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const supabase = createClient();
      const rows = groupStudents.map((s) => ({
        student_id: s.id,
        group_id: selectedGroupId,
        session_date: sessionDate,
        status: statusMap[s.id] ?? "present",
      }));

      const { error: upsertErr } = await supabase
        .from("attendance")
        .upsert(rows, { onConflict: "student_id,session_date" });

      if (upsertErr) {
        setError("تعذر حفظ الغياب. يرجى المحاولة مرة أخرى.");
        setSaving(false);
        return;
      }

      setSavedMsg("تم حفظ الغياب بنجاح ✅");
    } catch {
      setError("حدث خطأ أثناء الحفظ.");
    } finally {
      setSaving(false);
    }
  }

  const currentGroup = groups.find((g) => g.id === selectedGroupId);
  const absentStudents = groupStudents.filter(
    (s) => statusMap[s.id] === "absent"
  );

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2B2D5C]">
          تسجيل الغياب
        </h1>
        <p className="text-xs sm:text-sm text-[#484A7A]">
          اضغطي على اسم الطالب لتبديل حالته بين حاضر وغائب
        </p>
      </div>

      {/* Group Switcher + Date */}
      <div className="grid gap-3 sm:grid-cols-3">
        <select
          value={selectedGroupId}
          onChange={(e) => setSelectedGroupId(e.target.value)}
          className="sm:col-span-2 rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] px-4 py-3 text-xs sm:text-sm font-bold text-[#2B2D5C] focus:outline-none"
        >
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {pkgMap.get(g.package_id) ?? ""} · {g.name} ({g.schedule_label})
            </option>
          ))}
        </select>

        <input
          type="date"
          value={sessionDate}
          onChange={(e) => handleDateChange(e.target.value)}
          className="rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] px-4 py-3 text-xs sm:text-sm font-bold text-[#2B2D5C] focus:outline-none"
        />
      </div>

      {/* Bulk Controls & Live Count */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#EEEAF5] p-3.5 border border-[#C5C2DF]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => markAll("present")}
            className="rounded-xl bg-[#E3F3EA] px-3 py-1.5 text-xs font-bold text-[#27734D] hover:opacity-90 cursor-pointer"
          >
            الكل حاضر
          </button>
          <button
            type="button"
            onClick={() => markAll("absent")}
            className="rounded-xl bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700 hover:opacity-90 cursor-pointer"
          >
            الكل غائب
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="text-[#27734D]">
            حاضر: {toArabicDigits(presentCount)}
          </span>
          <span className="text-red-700">
            غائب: {toArabicDigits(absentCount)}
          </span>
        </div>
      </div>

      {/* Student Rows */}
      {groupStudents.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF9FD] p-8 text-center text-sm text-[#484A7A] border border-[#C5C2DF]">
          لا يوجد طلبة مسجلون في هذه المجموعة.
        </div>
      ) : (
        <div className="space-y-2.5">
          {groupStudents.map((s) => {
            const isPresent = (statusMap[s.id] ?? "present") === "present";
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleStudent(s.id)}
                className={`flex w-full items-center justify-between rounded-2xl p-4 border transition-all cursor-pointer ${
                  isPresent
                    ? "bg-[#FAF9FD] border-[#C5C2DF] hover:border-[#27734D]"
                    : "bg-red-50/90 border-red-300"
                }`}
              >
                <span className="font-display text-sm font-bold text-[#2B2D5C]">
                  {s.full_name}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    isPresent
                      ? "bg-[#E3F3EA] text-[#27734D]"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {isPresent ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>حاضر</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" />
                      <span>غائب</span>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedMsg && (
        <div className="rounded-2xl bg-[#E3F3EA] border border-[#27734D]/25 p-3 text-xs font-bold text-[#27734D]">
          {savedMsg}
        </div>
      )}

      {/* Save Button */}
      <button
        type="button"
        disabled={saving || groupStudents.length === 0}
        onClick={handleSave}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF8A1F] px-6 py-3.5 text-sm font-bold text-[#2B2D5C] shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "جاري الحفظ..." : "حفظ الغياب"}</span>
      </button>

      {/* WhatsApp Notifications for Absent Students */}
      {absentStudents.length > 0 && (
        <div className="rounded-3xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] space-y-3">
          <p className="font-display text-sm font-bold text-[#2B2D5C]">
            إبلاغ أولياء أمور الغائبين عبر واتساب ({toArabicDigits(absentStudents.length)})
          </p>
          <div className="space-y-2">
            {absentStudents.map((s) => {
              const link = buildWhatsAppLink(
                s.parent_whatsapp,
                `السلام عليكم ولي أمر الطالب/ة ${s.full_name}، نحيطكم علماً بتغيّب الطالب عن حصة اليوم (${sessionDate}) في ${currentGroup?.name ?? ""} — ميس أميرة.`
              );
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-[#EEEAF5] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-bold text-[#2B2D5C]">{s.full_name}</span>
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#27734D] px-3 py-1.5 font-bold text-[#F7F6FC]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>إرسال تنبيه</span>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
