import { DashboardShell } from "@/components/DashboardShell";
import { GradesClient } from "@/components/dashboard/GradesClient";
import { startDashboardAuth } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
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

  const { supabase, authPromise } = await startDashboardAuth();
  {
    const [
      { data: { user } },
      { data: grps },
      { data: pkgs },
      { data: studs },
      { data: ass },
    ] = await Promise.all([
      authPromise,
      supabase
        .from("groups")
        .select("id, name, package_id")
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
        .from("assessments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(150),
    ]);
    if (!user) redirect("/dashboard/login");

    groups = (grps ?? []) as GroupRow[];
    packages = (pkgs ?? []) as PackageRow[];
    students = (studs ?? []) as StudentRow[];
    assessments = (ass ?? []) as AssessmentRow[];

    const assessmentIds = assessments.map((a) => a.id);
    if (assessmentIds.length > 0) {
      const { data: grd } = await supabase
        .from("grades")
        .select("id, assessment_id, student_id, score")
        .in("assessment_id", assessmentIds);
      grades = (grd ?? []) as GradeRow[];
    }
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
