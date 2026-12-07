export type RequestStatus = "pending" | "approved" | "archived";
export type AttendanceStatus = "present" | "absent";
export type PaymentMethod = "cash" | "vodafone_cash" | "instapay";

export interface PackageRow {
  id: string;
  name: string;
  subtitle: string;
  monthly_price: number;
  sessions_per_week: number;
  features: string[];
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface GroupRow {
  id: string;
  package_id: string;
  name: string;
  schedule_label: string;
  capacity: number;
  is_active: boolean;
  created_at: string;
}

export interface RegistrationRequestRow {
  id: string;
  student_name: string;
  parent_whatsapp: string;
  package_id: string;
  previous_score: string | null;
  notes: string | null;
  status: RequestStatus;
  assigned_group_id: string | null;
  created_at: string;
}

export interface StudentRow {
  id: string;
  full_name: string;
  parent_whatsapp: string;
  package_id: string;
  group_id: string;
  locked_monthly_price: number;
  is_active: boolean;
  joined_at: string;
}

export interface AttendanceRow {
  id: string;
  student_id: string;
  group_id: string;
  session_date: string;
  status: AttendanceStatus;
  created_at: string;
}

export interface AssessmentRow {
  id: string;
  group_id: string;
  title: string;
  max_score: number;
  assessment_date: string;
  created_at: string;
}

export interface GradeRow {
  id: string;
  assessment_id: string;
  student_id: string;
  score: number;
  created_at: string;
}

export interface PaymentRow {
  id: string;
  student_id: string;
  billing_month: string;
  amount: number;
  method: PaymentMethod;
  notes: string | null;
  paid_at: string;
}
