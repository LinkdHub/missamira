import { DashboardShell } from "@/components/DashboardShell";
import {
  StudentsClient,
  type StudentSummaryItem,
} from "@/components/dashboard/StudentsClient";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCurrentBillingMonth } from "@/lib/format";
import type { GroupRow, PackageRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardStudentsPage() {
  const billingMonth = getCurrentBillingMonth();
  let students: StudentSummaryItem[] = [];
  let packages: PackageRow[] = [];
  let groups: GroupRow[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [{ data: studs }, { data: pkgs }, { data: grps }, { data: att }, { data: pays }] =
      await Promise.all([
        supabase
          .from("students")
          .select("*")
          .eq("is_active", true)
          .order("full_name", { ascending: true }),
        supabase
          .from("packages")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase.from("groups").select("*"),
        supabase.from("attendance").select("student_id, status"),
        supabase
          .from("payments")
          .select("student_id")
          .eq("billing_month", billingMonth),
      ]);

    packages = (pkgs ?? []) as PackageRow[];
    groups = (grps ?? []) as GroupRow[];

    const pkgMap = new Map(packages.map((p) => [p.id, p.name]));
    const grpMap = new Map(groups.map((g) => [g.id, g.name]));
    const paidSet = new Set((pays ?? []).map((p) => p.student_id));

    const attTotals = new Map<string, { total: number; present: number }>();
    for (const a of att ?? []) {
      const cur = attTotals.get(a.student_id) ?? { total: 0, present: 0 };
      cur.total += 1;
      if (a.status === "present") cur.present += 1;
      attTotals.set(a.student_id, cur);
    }

    students = (studs ?? []).map((s) => {
      const stats = attTotals.get(s.id);
      const pct =
        stats && stats.total > 0
          ? Math.round((stats.present / stats.total) * 100)
          : 100;
      return {
        id: s.id,
        full_name: s.full_name,
        parent_whatsapp: s.parent_whatsapp,
        package_id: s.package_id,
        group_id: s.group_id,
        package_name: pkgMap.get(s.package_id) ?? "",
        group_name: grpMap.get(s.group_id) ?? "",
        attendance_pct: pct,
        is_paid_this_month: paidSet.has(s.id),
      };
    });
  }

  return (
    <DashboardShell title="الطلبة" backHref="/dashboard">
      <StudentsClient
        students={students}
        packages={packages}
        groups={groups}
      />
    </DashboardShell>
  );
}
