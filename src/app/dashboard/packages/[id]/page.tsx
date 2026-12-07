import { notFound, redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { PackageFormClient } from "@/components/dashboard/PackageFormClient";
import { startDashboardAuth } from "@/lib/supabase/server";
import type { PackageRow } from "@/types/database";

export const dynamic = "force-dynamic";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PackageFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, authPromise } = await startDashboardAuth();
  let initialPackage: PackageRow | null = null;

  if (id !== "new") {
    if (!UUID_REGEX.test(id)) notFound();
    const [{ data: { user } }, { data }] = await Promise.all([
      authPromise,
      supabase
        .from("packages")
        .select("*")
        .eq("id", id)
        .single(),
    ]);
    if (!user) redirect("/dashboard/login");
    if (!data) notFound();
    initialPackage = data as PackageRow;
  } else {
    const {
      data: { user },
    } = await authPromise;
    if (!user) redirect("/dashboard/login");
  }

  return (
    <DashboardShell
      title={id === "new" ? "باقة جديدة" : "تعديل الباقة"}
      backHref="/dashboard/packages"
      backLabel="الباقات"
    >
      <PackageFormClient initialPackage={initialPackage} />
    </DashboardShell>
  );
}
