"use client";

import { useState, useMemo, useEffect } from "react";
import { Plus, Save, MessageCircle, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buildGradeResultLink } from "@/lib/whatsapp";
import { getTodayISO, toArabicDigits } from "@/lib/format";
import type {
  AssessmentRow,
  GradeRow,
  GroupRow,
  PackageRow,
  StudentRow,
} from "@/types/database";

interface GradesClientProps {
  groups: GroupRow[];
  packages: PackageRow[];
  students: StudentRow[];
  initialAssessments: AssessmentRow[];
  initialGrades: GradeRow[];
}

export function GradesClient({
  groups,
  packages,
  students,
  initialAssessments,
  initialGrades,
}: GradesClientProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    groups[0]?.id ?? ""
  );
  const [assessments, setAssessments] =
    useState<AssessmentRow[]>(initialAssessments);
  const [grades, setGrades] = useState<GradeRow[]>(initialGrades);

  const groupAssessments = useMemo(
    () => assessments.filter((a) => a.group_id === selectedGroupId),
    [assessments, selectedGroupId]
  );

  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>(
    groupAssessments[0]?.id ?? ""
  );

  // New assessment form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newMaxScore, setNewMaxScore] = useState("20");

  // Inline score inputs: student_id -> string value
  const [scores, setScores] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pkgMap = useMemo(
    () => new Map(packages.map((p) => [p.id, p.name])),
    [packages]
  );

  const groupStudents = useMemo(
    () => students.filter((s) => s.group_id === selectedGroupId),
    [students, selectedGroupId]
  );

  useEffect(() => {
    if (!groupAssessments.some((a) => a.id === selectedAssessmentId)) {
      setSelectedAssessmentId(groupAssessments[0]?.id ?? "");
    }
  }, [selectedGroupId, groupAssessments, selectedAssessmentId]);

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const s of groupStudents) {
      const existing = grades.find(
        (g) => g.assessment_id === selectedAssessmentId && g.student_id === s.id
      );
      next[s.id] = existing !== undefined ? String(existing.score) : "";
    }
    setScores(next);
    setMsg(null);
    setError(null);
  }, [selectedAssessmentId, groupStudents, grades]);

  const currentAssessment = assessments.find(
    (a) => a.id === selectedAssessmentId
  );

  const numericScores = useMemo(
    () =>
      groupStudents
        .map((s) => Number(scores[s.id]))
        .filter(
          (n) => !Number.isNaN(n) && scores[groupStudents[0]?.id] !== undefined
        )
        .filter((_, idx) => scores[groupStudents[idx]?.id]?.trim() !== ""),
    [groupStudents, scores]
  );

  const avgScore =
    numericScores.length > 0
      ? Math.round(
          (numericScores.reduce((a, b) => a + b, 0) / numericScores.length) * 10
        ) / 10
      : 0;
  const highestScore =
    numericScores.length > 0 ? Math.max(...numericScores) : 0;

  async function handleCreateAssessment(e: React.FormEvent) {
    e.preventDefault();
    const cleanTitle = newTitle.trim();
    if (!selectedGroupId || !cleanTitle || cleanTitle.length > 120) {
      setError("يرجى إدخال اسم التقييم بشكل صحيح.");
      return;
    }
    const maxVal = Math.round(Number(newMaxScore));
    if (!Number.isFinite(maxVal) || maxVal < 1 || maxVal > 1000) {
      setError("يرجى إدخال درجة عظمى صحيحة (١ إلى ١٠٠٠).");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: insErr } = await supabase
        .from("assessments")
        .insert({
          group_id: selectedGroupId,
          title: newTitle.trim(),
          max_score: maxVal,
          assessment_date: getTodayISO(),
        })
        .select("*")
        .single();

      if (insErr || !data) {
        setError("تعذر إنشاء التقييم الجديد.");
        setSaving(false);
        return;
      }

      const created = data as AssessmentRow;
      setAssessments((prev) => [created, ...prev]);
      setSelectedAssessmentId(created.id);
      setNewTitle("");
      setShowNewForm(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveGrades() {
    if (!selectedAssessmentId || !currentAssessment) return;
    setSaving(true);
    setError(null);
    setMsg(null);

    try {
      const rows = groupStudents
        .filter((s) => scores[s.id]?.trim() !== "")
        .map((s) => {
          const parsed = Number(scores[s.id]);
          return {
            assessment_id: selectedAssessmentId,
            student_id: s.id,
            score: Number.isFinite(parsed)
              ? Math.min(currentAssessment.max_score, Math.max(0, parsed))
              : 0,
          };
        });

      if (rows.length === 0) {
        setError("أدخلي درجة واحدة على الأقل قبل الحفظ.");
        setSaving(false);
        return;
      }

      const supabase = createClient();
      const { data, error: upErr } = await supabase
        .from("grades")
        .upsert(rows, { onConflict: "assessment_id,student_id" })
        .select("*");

      if (upErr) {
        setError("تعذر حفظ الدرجات.");
        setSaving(false);
        return;
      }

      if (data) {
        setGrades((prev) => {
          const rest = prev.filter(
            (g) => g.assessment_id !== selectedAssessmentId
          );
          return [...rest, ...(data as GradeRow[])];
        });
      }
      setMsg("تم حفظ الدرجات بنجاح ✅");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2B2D5C]">
            رصد الدرجات
          </h1>
          <p className="text-xs text-[#484A7A]">
            اختاري المجموعة وأنشئي تقييماً أو عدّلي الدرجات مباشرة
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B2D5C] px-4 py-2 text-xs font-bold text-[#F7F6FC] hover:bg-[#35386E] cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#FF8A1F]" />
          <span>تقييم جديد</span>
        </button>
      </div>

      {/* Group & Assessment Selectors */}
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          value={selectedGroupId}
          onChange={(e) => setSelectedGroupId(e.target.value)}
          className="rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] px-4 py-3 text-xs sm:text-sm font-bold text-[#2B2D5C]"
        >
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {pkgMap.get(g.package_id) ?? ""} · {g.name}
            </option>
          ))}
        </select>

        <select
          value={selectedAssessmentId}
          onChange={(e) => setSelectedAssessmentId(e.target.value)}
          className="rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] px-4 py-3 text-xs sm:text-sm font-bold text-[#2B2D5C]"
        >
          {groupAssessments.length === 0 ? (
            <option value="">لا توجد تقييمات — أنشئي تقييماً جديداً</option>
          ) : (
            groupAssessments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} (من {toArabicDigits(a.max_score)})
              </option>
            ))
          )}
        </select>
      </div>

      {/* New Assessment Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateAssessment}
          className="rounded-2xl bg-[#EEEAF5] p-4 border border-[#C5C2DF] grid gap-3 sm:grid-cols-3 items-end"
        >
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2B2D5C]">
              اسم التقييم / الامتحان
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="مثال: اختبار الوحدة الأولى"
              className="w-full rounded-xl bg-[#FAF9FD] border border-[#C5C2DF] px-3 py-2 text-xs text-[#2B2D5C]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2B2D5C]">
              الدرجة العظمى
            </label>
            <input
              type="number"
              min={1}
              required
              value={newMaxScore}
              onChange={(e) => setNewMaxScore(e.target.value)}
              className="w-full rounded-xl bg-[#FAF9FD] border border-[#C5C2DF] px-3 py-2 text-xs text-[#2B2D5C]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#FF8A1F] py-2.5 text-xs font-bold text-[#2B2D5C] cursor-pointer"
          >
            إنشاء التقييم
          </button>
        </form>
      )}

      {/* Live Stats */}
      {currentAssessment && (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#FAF9FD] p-3.5 border border-[#C5C2DF] text-center">
            <p className="font-display text-lg font-extrabold text-[#2B2D5C]">
              {toArabicDigits(avgScore)} / {toArabicDigits(currentAssessment.max_score)}
            </p>
            <p className="text-[11px] text-[#484A7A]">متوسط الدرجات</p>
          </div>
          <div className="rounded-2xl bg-[#FAF9FD] p-3.5 border border-[#C5C2DF] text-center">
            <p className="font-display text-lg font-extrabold text-[#27734D]">
              {toArabicDigits(highestScore)} / {toArabicDigits(currentAssessment.max_score)}
            </p>
            <p className="text-[11px] text-[#484A7A]">أعلى درجة</p>
          </div>
        </div>
      )}

      {/* Student Score Entry */}
      {!currentAssessment ? (
        <div className="rounded-2xl bg-[#FAF9FD] p-8 text-center text-sm text-[#484A7A] border border-[#C5C2DF]">
          اضغطي على &ldquo;تقييم جديد&rdquo; لإضافة امتحان ورصد درجات الطلبة.
        </div>
      ) : groupStudents.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF9FD] p-8 text-center text-sm text-[#484A7A] border border-[#C5C2DF]">
          لا يوجد طلبة في هذه المجموعة.
        </div>
      ) : (
        <div className="space-y-2.5">
          {groupStudents.map((s) => {
            const val = scores[s.id] ?? "";
            const num = Number(val);
            const hasValidScore = val.trim() !== "" && !Number.isNaN(num);
            const waLink = hasValidScore
              ? buildGradeResultLink({
                  parentWhatsapp: s.parent_whatsapp,
                  studentName: s.full_name,
                  assessmentTitle: currentAssessment.title,
                  score: num,
                  maxScore: currentAssessment.max_score,
                })
              : null;

            return (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF9FD] p-3.5 border border-[#C5C2DF]"
              >
                <span className="font-display text-xs sm:text-sm font-bold text-[#2B2D5C]">
                  {s.full_name}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="number"
                    min={0}
                    max={currentAssessment.max_score}
                    step="0.5"
                    value={val}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [s.id]: e.target.value,
                      }))
                    }
                    placeholder="—"
                    className="w-20 rounded-xl bg-[#EEEAF5] border border-[#C5C2DF] px-2.5 py-1.5 text-center text-sm font-bold text-[#2B2D5C] focus:border-[#FF8A1F] focus:outline-none"
                  />
                  <span className="text-xs text-[#484A7A]">
                    / {toArabicDigits(currentAssessment.max_score)}
                  </span>

                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="إرسال النتيجة عبر واتساب"
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#27734D] text-[#F7F6FC] hover:opacity-90"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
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

      {msg && (
        <div className="rounded-2xl bg-[#E3F3EA] border border-[#27734D]/25 p-3 text-xs font-bold text-[#27734D]">
          {msg}
        </div>
      )}

      {currentAssessment && groupStudents.length > 0 && (
        <button
          type="button"
          disabled={saving}
          onClick={handleSaveGrades}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF8A1F] px-6 py-3.5 text-sm font-bold text-[#2B2D5C] shadow-md hover:opacity-95 disabled:opacity-50 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "جاري الحفظ..." : "حفظ الدرجات"}</span>
        </button>
      )}
    </div>
  );
}
