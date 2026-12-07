import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { PackageFormClient } from "@/components/dashboard/PackageFormClient";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { PackageRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PackageFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let initialPackage: PackageRow | null = null;

  if (id !== "new") {
    if (!isSupabaseConfigured()) notFound();
    const supabase = await createClient();
    const { data } = await supabase
      .from("packages")
      .select("*")
      .eq("id", id)
      .single();
    if (!data) notFound();
    initialPackage = data as PackageRow;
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
