import { DashboardShell } from "@/components/DashboardShell";
import { GradesClient } from "@/components/dashboard/GradesClient";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type {
  AssessmentRow,
  GradeRow,
  GroupRow,
  PackageRow,
  StudentRow,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardGradesPage() {
  let groups: GroupRow[] = [];
  let packages: PackageRow[] = [];
  let students: StudentRow[] = [];
  let assessments: AssessmentRow[] = [];
  let grades: GradeRow[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [
      { data: grps },
      { data: pkgs },
      { data: studs },
      { data: ass },
      { data: grd },
    ] = await Promise.all([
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
      supabase
        .from("assessments")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("grades").select("*"),
    ]);

    groups = (grps ?? []) as GroupRow[];
    packages = (pkgs ?? []) as PackageRow[];
    students = (studs ?? []) as StudentRow[];
    assessments = (ass ?? []) as AssessmentRow[];
    grades = (grd ?? []) as GradeRow[];
  }

  return (
    <DashboardShell title="رصد الدرجات" backHref="/dashboard">
      <GradesClient
        groups={groups}
        packages={packages}
        students={students}
        initialAssessments={assessments}
        initialGrades={grades}
      />
    </DashboardShell>
  );
}
