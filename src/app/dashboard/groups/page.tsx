import { DashboardShell } from "@/components/DashboardShell";
import { GroupsClient } from "@/components/dashboard/GroupsClient";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { GroupRow, PackageRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardGroupsPage() {
  let groupsWithCounts: (GroupRow & { student_count: number })[] = [];
  let packages: PackageRow[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [{ data: grps }, { data: pkgs }, { data: studs }] = await Promise.all([
      supabase.from("groups").select("*").order("created_at", { ascending: true }),
      supabase
        .from("packages")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("students").select("group_id").eq("is_active", true),
    ]);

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
    <DashboardShell title="المجموعات" backHref="/dashboard">
      <GroupsClient initialGroups={groupsWithCounts} packages={packages} />
    </DashboardShell>
  );
}
