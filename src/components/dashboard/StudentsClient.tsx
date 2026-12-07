"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, ChevronLeft, AlertCircle } from "lucide-react";
import { toArabicDigits } from "@/lib/format";
import type { GroupRow, PackageRow } from "@/types/database";

export interface StudentSummaryItem {
  id: string;
  full_name: string;
  parent_whatsapp: string;
  package_id: string;
  group_id: string;
  package_name: string;
  group_name: string;
  attendance_pct: number;
  is_paid_this_month: boolean;
}

interface StudentsClientProps {
  students: StudentSummaryItem[];
  packages: PackageRow[];
  groups: GroupRow[];
}

export function StudentsClient({
  students,
  packages,
  groups,
}: StudentsClientProps) {
  const [search, setSearch] = useState("");
  const [pkgFilter, setPkgFilter] = useState<string>("all");
  const [groupFilter, setGroupFilter] = useState<string>("all");

  const visibleGroups = useMemo(() => {
    if (pkgFilter === "all") return groups;
    return groups.filter((g) => g.package_id === pkgFilter);
  }, [groups, pkgFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (q && !s.full_name.toLowerCase().includes(q)) return false;
      if (pkgFilter !== "all" && s.package_id !== pkgFilter) return false;
      if (groupFilter !== "all" && s.group_id !== groupFilter) return false;
      return true;
    });
  }, [students, search, pkgFilter, groupFilter]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2B2D5C]">
            قائمة الطلبة ({toArabicDigits(filtered.length)})
          </h1>
          <p className="text-xs text-[#484A7A]">
            اضغطي على اسم الطالب لعرض ملفه الكامل وسجل الدرجات والحضور
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9C9EC4]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث باسم الطالب..."
          className="w-full rounded-2xl bg-[#FAF9FD] border border-[#C5C2DF] pr-10 pl-4 py-3 text-sm text-[#2B2D5C] placeholder:text-[#9C9EC4] focus:border-[#FF8A1F] focus:outline-none"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select
          value={pkgFilter}
          onChange={(e) => {
            setPkgFilter(e.target.value);
            setGroupFilter("all");
          }}
          className="rounded-xl bg-[#FAF9FD] border border-[#C5C2DF] px-3 py-2 text-xs font-bold text-[#2B2D5C] focus:outline-none"
        >
          <option value="all">كل الصفوف</option>
          {packages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="rounded-xl bg-[#FAF9FD] border border-[#C5C2DF] px-3 py-2 text-xs font-bold text-[#2B2D5C] focus:outline-none"
        >
          <option value="all">كل المجموعات</option>
          {visibleGroups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      {/* Student Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#FAF9FD] p-8 text-center text-sm text-[#484A7A] border border-[#C5C2DF]">
          لا يوجد طلبة مطابقون لخيارات البحث.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((s) => (
            <Link
              key={s.id}
              href={`/dashboard/students/${s.id}`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF9FD] p-4 border border-[#C5C2DF]/80 hover:border-[#FF8A1F] transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display text-sm font-bold text-[#2B2D5C]">
                    {s.full_name}
                  </h3>
                  {!s.is_paid_this_month && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFEAD6] px-2 py-0.5 text-[10px] font-bold text-[#A34800]">
                      <AlertCircle className="h-3 w-3" />
                      لم يدفع
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#484A7A]">
                  {s.package_name} · {s.group_name}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-left">
                  <span className="block font-display text-sm font-extrabold text-[#27734D]">
                    {toArabicDigits(s.attendance_pct)}٪
                  </span>
                  <span className="block text-[10px] text-[#484A7A]">حضور</span>
                </div>
                <ChevronLeft className="h-4 w-4 text-[#9C9EC4]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
