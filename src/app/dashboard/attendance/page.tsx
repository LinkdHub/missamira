import { DashboardShell } from "@/components/DashboardShell";
import { AttendanceClient } from "@/components/dashboard/AttendanceClient";
import { startDashboardAuth } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getTodayISO } from "@/lib/format";
import type {
  AttendanceRow,
  GroupRow,
  PackageRow,
  StudentRow,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardAttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  const params = await searchParams;
  const today = getTodayISO();

  let groups: GroupRow[] = [];
  let packages: PackageRow[] = [];
  let students: StudentRow[] = [];
  let attendance: AttendanceRow[] = [];

  const { supabase, authPromise } = await startDashboardAuth();
  {
    const [
      { data: { user } },
      { data: grps },
      { data: pkgs },
      { data: studs },
      { data: att },
    ] = await Promise.all([
      authPromise,
      supabase
        .from("groups")
        .select("id, name, schedule_label, package_id")
        .eq("is_active", true),
      supabase
        .from("packages")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("students")
        .select("id, full_name, parent_whatsapp, group_id")
        .eq("is_active", true)
        .order("full_name", { ascending: true }),
      supabase
        .from("attendance")
        .select("id, student_id, group_id, session_date, status")
        .eq("session_date", today),
    ]);
    if (!user) redirect("/dashboard/login");

    groups = (grps ?? []) as GroupRow[];
    packages = (pkgs ?? []) as PackageRow[];
    students = (studs ?? []) as StudentRow[];
    attendance = (att ?? []) as AttendanceRow[];
  }

  return (
    <DashboardShell title="الغياب" backHref="/dashboard">
      <AttendanceClient
        groups={groups}
        packages={packages}
        students={students}
        initialAttendance={attendance}
        initialGroupId={params.group}
      />
    </DashboardShell>
  );
}
