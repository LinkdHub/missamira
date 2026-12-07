import { DashboardShell } from "@/components/DashboardShell";
import { RequestsClient } from "@/components/dashboard/RequestsClient";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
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

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [{ data: reqs }, { data: pkgs }, { data: grps }, { data: studs }] =
      await Promise.all([
        supabase
          .from("registration_requests")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("packages")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase.from("groups").select("*").eq("is_active", true),
        supabase
          .from("students")
          .select("group_id")
          .eq("is_active", true),
      ]);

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
