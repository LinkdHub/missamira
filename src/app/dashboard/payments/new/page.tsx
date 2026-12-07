import { DashboardShell } from "@/components/DashboardShell";
import { PaymentFormClient } from "@/components/dashboard/PaymentFormClient";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { StudentRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function NewPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string }>;
}) {
  const params = await searchParams;
  let students: StudentRow[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("students")
      .select("*")
      .eq("is_active", true)
      .order("full_name", { ascending: true });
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
