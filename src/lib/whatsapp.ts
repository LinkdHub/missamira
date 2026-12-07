export const MISS_AMIRA_WHATSAPP = "201005243695";
export const MISS_AMIRA_PHONE_DISPLAY = "0100 524 3695";
export const DEVELOPER_WHATSAPP = "201006403927";

/**
 * Normalizes an Egyptian mobile number (e.g. 01012345678 -> 201012345678)
 */
export function normalizeEgyptPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("20") && digits.length >= 12) {
    return digits;
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return `2${digits}`;
  }
  if (digits.length === 10 && digits.startsWith("1")) {
    return `20${digits}`;
  }
  return digits;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const normalized = normalizeEgyptPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildRegistrationInquiryLink(gradeName?: string): string {
  const text = gradeName
    ? `السلام عليكم ميس أميرة، أود الاستفسار عن المواعيد والاشتراك في ${gradeName}.`
    : "السلام عليكم ميس أميرة، أود الاستفسار عن المواعيد والاشتراك.";
  return buildWhatsAppLink(MISS_AMIRA_WHATSAPP, text);
}

export function buildRegistrationConfirmMessage(params: {
  studentName: string;
  gradeName: string;
  parentWhatsapp: string;
  previousScore?: string;
  notes?: string;
}): string {
  const lines = [
    "السلام عليكم ميس أميرة، أود تسجيل طالب جديد:",
    `• الاسم: ${params.studentName}`,
    `• الصف: ${params.gradeName}`,
    `• واتساب ولي الأمر: ${params.parentWhatsapp}`,
  ];
  if (params.previousScore) {
    lines.push(`• الدرجة السابقة: ${params.previousScore}`);
  }
  if (params.notes) {
    lines.push(`• ملاحظات: ${params.notes}`);
  }
  return lines.join("\n");
}

export function buildAcceptanceWhatsAppLink(params: {
  parentWhatsapp: string;
  studentName: string;
  gradeName: string;
  groupName: string;
  scheduleLabel: string;
}): string {
  const text = [
    `أهلاً بحضرتك ولي أمر الطالب/ة ${params.studentName} 🌟`,
    `تم قبول طلب التسجيل مع ميس أميرة في ${params.gradeName}.`,
    `• المجموعة: ${params.groupName}`,
    `• الموعد: ${params.scheduleLabel}`,
    `يسعدنا انضمامكم، وبانتظاركم في أول حصة!`,
  ].join("\n");
  return buildWhatsAppLink(params.parentWhatsapp, text);
}

export function buildAttendanceParentMessage(params: {
  studentName: string;
  status: "present" | "absent";
  dateLabel: string;
  groupName: string;
}): string {
  const statusText =
    params.status === "present" ? "حاضر ✅" : "غائب ❌";
  const text = [
    `متابعة الحضور - ميس أميرة`,
    `ولي أمر الطالب/ة: ${params.studentName}`,
    `• المجموعة: ${params.groupName}`,
    `• التاريخ: ${params.dateLabel}`,
    `• الحالة اليوم: ${statusText}`,
  ].join("\n");
  return buildWhatsAppLink("", text);
}

export function buildPaymentReceiptLink(params: {
  parentWhatsapp: string;
  studentName: string;
  monthLabel: string;
  amount: number;
  methodLabel: string;
}): string {
  const text = [
    `إيصال سداد اشتراك - ميس أميرة ✅`,
    `• الطالب/ة: ${params.studentName}`,
    `• الشهر: ${params.monthLabel}`,
    `• المبلغ المدفوع: ${params.amount} ج.م`,
    `• طريقة الدفع: ${params.methodLabel}`,
    `شكراً لتعاونكم مع تمنياتنا بالتوفيق الدائم 🌟`,
  ].join("\n");
  return buildWhatsAppLink(params.parentWhatsapp, text);
}

export function buildGradeResultLink(params: {
  parentWhatsapp: string;
  studentName: string;
  assessmentTitle: string;
  score: number;
  maxScore: number;
}): string {
  const pct = Math.round((params.score / params.maxScore) * 100);
  const text = [
    `نتيجة تقييم - ميس أميرة 📝`,
    `• الطالب/ة: ${params.studentName}`,
    `• التقييم: ${params.assessmentTitle}`,
    `• الدرجة: ${params.score} من ${params.maxScore} (${pct}%)`,
    `بالتوفيق والنجاح المستمر 🌟`,
  ].join("\n");
  return buildWhatsAppLink(params.parentWhatsapp, text);
}
