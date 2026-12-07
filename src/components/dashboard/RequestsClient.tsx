"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Check, Archive, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buildAcceptanceWhatsAppLink, buildWhatsAppLink } from "@/lib/whatsapp";
import { getRelativeTimeArabic, toArabicDigits } from "@/lib/format";
import type {
  GroupRow,
  PackageRow,
  RegistrationRequestRow,
  RequestStatus,
} from "@/types/database";

interface RequestsClientProps {
  initialRequests: RegistrationRequestRow[];
  packages: PackageRow[];
  groups: (GroupRow & { student_count: number })[];
}

export function RequestsClient({
  initialRequests,
  packages,
  groups,
}: RequestsClientProps) {
  const router = useRouter();
  const [requests, setRequests] = useState(initialRequests);
  const [tab, setTab] = useState<RequestStatus>("pending");
  const [selectedGroups, setSelectedGroups] = useState<Record<string, string>>(
    () => {
      const map: Record<string, string> = {};
      for (const req of initialRequests) {
        const firstGrp = groups.find((g) => g.package_id === req.package_id);
        if (req.assigned_group_id) map[req.id] = req.assigned_group_id;
        else if (firstGrp) map[req.id] = firstGrp.id;
      }
      return map;
    }
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pkgMap = new Map(packages.map((p) => [p.id, p]));
  const grpMap = new Map(groups.map((g) => [g.id, g]));

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const archivedCount = requests.filter((r) => r.status === "archived").length;

  const filtered = requests.filter((r) => r.status === tab);

  async function handleApprove(req: RegistrationRequestRow) {
    const groupId = selectedGroups[req.id];
    const pkg = pkgMap.get(req.package_id);
    if (!groupId || !pkg) {
      setError("يرجى اختيار المجموعة المناسبة أولاً.");
      return;
    }
    setBusyId(req.id);
    setError(null);
    try {
      const supabase = createClient();

      // 1. Insert student with locked_monthly_price
      const { error: stuErr } = await supabase.from("students").insert({
        full_name: req.student_name,
        parent_whatsapp: req.parent_whatsapp,
        package_id: req.package_id,
        group_id: groupId,
        locked_monthly_price: pkg.monthly_price,
        is_active: true,
      });

      if (stuErr) {
        setError("تعذر إضافة الطالب. تأكدي من الصلاحيات.");
        setBusyId(null);
        return;
      }

      // 2. Update request status
      const { error: reqErr } = await supabase
        .from("registration_requests")
        .update({ status: "approved", assigned_group_id: groupId })
        .eq("id", req.id);

      if (reqErr) {
        setError("تم إضافة الطالب ولكن تعذر تحديث حالة الطلب.");
      }

      setRequests((prev) =>
        prev.map((r) =>
          r.id === req.id
            ? { ...r, status: "approved", assigned_group_id: groupId }
            : r
        )
      );
      router.refresh();
    } catch {
      setError("حدث خطأ غير متوقع.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleArchive(reqId: string) {
    setBusyId(reqId);
    setError(null);
    try {
      const supabase = createClient();
      const { error: reqErr } = await supabase
        .from("registration_requests")
        .update({ status: "archived" })
        .eq("id", reqId);
      if (reqErr) {
        setError("تعذر أرشفة الطلب.");
        setBusyId(null);
        return;
      }
      setRequests((prev) =>
        prev.map((r) => (r.id === reqId ? { ...r, status: "archived" } : r))
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2B2D5C]">
          طلبات التسجيل الجديدة
        </h1>
        <p className="text-xs sm:text-sm text-[#484A7A]">
          راجعي بيانات الطالب وسكّنيه في المجموعة المناسبة
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            key: "pending" as RequestStatus,
            label: `بانتظار المراجعة (${toArabicDigits(pendingCount)})`,
          },
          {
            key: "approved" as RequestStatus,
            label: `تم القبول (${toArabicDigits(approvedCount)})`,
          },
          {
            key: "archived" as RequestStatus,
            label: `مؤرشف (${toArabicDigits(archivedCount)})`,
          },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              tab === item.key
                ? "bg-[#2B2D5C] text-[#F7F6FC]"
                : "bg-[#FAF9FD] text-[#35386E] border border-[#C5C2DF] hover:bg-[#EEEAF5]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF9FD] p-8 text-center text-sm text-[#484A7A] border border-[#C5C2DF]">
          لا توجد طلبات في هذا التبويب حالياً.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => {
            const pkg = pkgMap.get(req.package_id);
            const availableGroups = groups.filter(
              (g) => g.package_id === req.package_id
            );
            const chosenGroupId = selectedGroups[req.id] ?? "";
            const chosenGroup = grpMap.get(chosenGroupId);

            const waHref =
              chosenGroup && pkg
                ? buildAcceptanceWhatsAppLink({
                    parentWhatsapp: req.parent_whatsapp,
                    studentName: req.student_name,
                    gradeName: pkg.name,
                    groupName: chosenGroup.name,
                    scheduleLabel: chosenGroup.schedule_label,
                  })
                : buildWhatsAppLink(
                    req.parent_whatsapp,
                    `أهلاً ولي أمر الطالب/ة ${req.student_name}، بخصوص طلب التسجيل مع ميس أميرة.`
                  );

            return (
              <div
                key={req.id}
                className="rounded-3xl bg-[#FAF9FD] p-5 border border-[#C5C2DF] shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#2B2D5C]">
                      {req.student_name}
                    </h3>
                    <p className="text-xs text-[#484A7A] mt-0.5">
                      {pkg?.name ?? "غير محدد"} · هاتف:{" "}
                      <span dir="ltr" className="font-semibold text-[#2B2D5C]">
                        {req.parent_whatsapp}
                      </span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#EEEAF5] px-2.5 py-1 text-[11px] font-semibold text-[#484A7A]">
                    {getRelativeTimeArabic(req.created_at)}
                  </span>
                </div>

                {(req.previous_score || req.notes) && (
                  <div className="rounded-2xl bg-[#EEEAF5] px-3.5 py-2.5 text-xs text-[#35386E]">
                    {req.previous_score && (
                      <span>الدرجة السابقة: {req.previous_score}</span>
                    )}
                    {req.previous_score && req.notes && <span> · </span>}
                    {req.notes && <span>ملاحظة: {req.notes}</span>}
                  </div>
                )}

                {req.status === "pending" && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#2B2D5C]">
                      اختر المجموعة للتسكين:
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {availableGroups.map((g) => {
                        const isSelected = chosenGroupId === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() =>
                              setSelectedGroups((prev) => ({
                                ...prev,
                                [req.id]: g.id,
                              }))
                            }
                            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#2B2D5C] text-[#F7F6FC] border-[#2B2D5C]"
                                : "bg-[#EEEAF5] text-[#2B2D5C] border-transparent hover:border-[#C5C2DF]"
                            }`}
                          >
                            <span>
                              {g.name} ({g.schedule_label})
                            </span>
                            <span>
                              {toArabicDigits(g.student_count)}/
                              {toArabicDigits(g.capacity)}{" "}
                              {isSelected ? "✓" : ""}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {req.status === "approved" && chosenGroup && (
                  <p className="text-xs font-semibold text-[#27734D]">
                    تم التسكين في: {chosenGroup.name} ({chosenGroup.schedule_label})
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {req.status === "pending" && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === req.id || !chosenGroup}
                        onClick={() => handleApprove(req)}
                        className="flex-1 min-w-[180px] flex items-center justify-center gap-1.5 rounded-xl bg-[#FF8A1F] px-4 py-2.5 text-xs font-bold text-[#2B2D5C] hover:opacity-95 disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="h-4 w-4" />
                        <span>
                          {busyId === req.id
                            ? "جاري القبول..."
                            : `قبول وتسكين في ${chosenGroup?.name ?? "..."}`}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === req.id}
                        onClick={() => handleArchive(req.id)}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-[#EEEAF5] px-3.5 py-2.5 text-xs font-bold text-[#484A7A] hover:bg-[#D8D3E6] cursor-pointer"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        <span>أرشفة</span>
                      </button>
                    </>
                  )}

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#27734D] px-4 py-2.5 text-xs font-bold text-[#F7F6FC] hover:opacity-95"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>واتساب</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
