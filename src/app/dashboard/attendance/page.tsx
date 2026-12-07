import { DashboardShell } from "@/components/DashboardShell";
import { AttendanceClient } from "@/components/dashboard/AttendanceClient";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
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

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [{ data: grps }, { data: pkgs }, { data: studs }, { data: att }] =
      await Promise.all([
        supabase.from("groups").select("*").eq("is_active", true),
        supabase
          .from("packages")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("students")
          .select("*")
          .eq("is_active", true)
          .order("full_name", { ascending: true }),
        supabase.from("attendance").select("*").eq("session_date", today),
      ]);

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
