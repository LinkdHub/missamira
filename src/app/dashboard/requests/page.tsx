import { DashboardShell } from "@/components/DashboardShell";
import { RequestsClient } from "@/components/dashboard/RequestsClient";
import { startDashboardAuth } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type {
  GroupRow,
  PackageRow,
  RegistrationRequestRow,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardRequestsPage() {
  let requests: RegistrationRequestRow[] = [];
  let packages: PackageRow[] = [];
  let groupsWithCounts: (GroupRow & { student_count: number })[] = [];

  const { supabase, authPromise } = await startDashboardAuth();
  {
    const [
      { data: { user } },
      { data: reqs },
      { data: pkgs },
      { data: grps },
      { data: studs },
    ] = await Promise.all([
      authPromise,
      supabase
        .from("registration_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(150),
      supabase
        .from("packages")
        .select("id, name, monthly_price")
        .order("sort_order", { ascending: true }),
      supabase
        .from("groups")
        .select("id, package_id, name, schedule_label, capacity")
        .eq("is_active", true),
      supabase
        .from("students")
        .select("group_id")
        .eq("is_active", true),
    ]);
    if (!user) redirect("/dashboard/login");

    requests = (reqs ?? []) as RegistrationRequestRow[];
    packages = (pkgs ?? []) as PackageRow[];

    const countMap = new Map<string, number>();
    for (const s of studs ?? []) {
      countMap.set(s.group_id, (countMap.get(s.group_id) ?? 0) + 1);
    }

    groupsWithCounts = ((grps ?? []) as GroupRow[]).map((g) => ({
      ...g,
      student_count: countMap.get(g.id) ?? 0,
    }));
  }

  return (
    <DashboardShell title="طلبات التسجيل" backHref="/dashboard">
      <RequestsClient
        initialRequests={requests}
        packages={packages}
        groups={groupsWithCounts}
      />
    </DashboardShell>
  );
}
