import { DashboardShell } from "@/components/DashboardShell";
import { PaymentFormClient } from "@/components/dashboard/PaymentFormClient";
import { startDashboardAuth } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { StudentRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function NewPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string }>;
}) {
  const params = await searchParams;
  let students: StudentRow[] = [];

  const { supabase, authPromise } = await startDashboardAuth();
  {
    const [{ data: { user } }, { data }] = await Promise.all([
      authPromise,
      supabase
        .from("students")
        .select("id, full_name, parent_whatsapp, locked_monthly_price")
        .eq("is_active", true)
        .order("full_name", { ascending: true }),
    ]);
    if (!user) redirect("/dashboard/login");
    students = (data ?? []) as StudentRow[];
  }

  return (
    <DashboardShell
      title="تسجيل دفعة"
      backHref="/dashboard/subscriptions"
      backLabel="الاشتراكات"
    >
      <PaymentFormClient
        students={students}
        initialStudentId={params.student}
      />
    </DashboardShell>
  );
}
