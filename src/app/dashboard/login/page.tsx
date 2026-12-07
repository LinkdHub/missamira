"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Lock, ArrowRight } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function DashboardLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!isSupabaseConfigured()) {
      setError(
        "يرجى إضافة متغيرات Supabase (NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY) لتفعيل تسجيل الدخول."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.");
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError("أدخلي البريد الإلكتروني أولاً لإرسال رابط استعادة كلمة المرور.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("قاعدة البيانات غير متصلة حالياً.");
      return;
    }
    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim()
    );
    if (resetError) {
      setError("تعذر إرسال رابط الاستعادة. تأكدي من صحة البريد الإلكتروني.");
      return;
    }
    setInfo("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.");
  }

  return (
    <div className="min-h-screen bg-[#D8D3E6] text-[#2B2D5C] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2.5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2B2D5C] text-[#FF8A1F] font-display text-2xl font-extrabold shadow-md">
            أ
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#2B2D5C]">
            لوحة تحكم ميس أميرة
          </h1>
          <p className="text-xs sm:text-sm text-[#484A7A]">
            إدارة الطلبة والمجموعات والغياب والاشتراكات
          </p>
        </div>

        {/* Login Card */}
        <form
          onSubmit={handleLogin}
          className="rounded-3xl bg-[#FAF9FD] p-6 sm:p-7 border border-[#C5C2DF] shadow-lg space-y-4"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block font-display text-xs font-bold text-[#2B2D5C]"
            >
              البريد الإلكتروني
            </label>
            <input
              id="email"
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="amira@example.com"
              className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm text-right text-[#2B2D5C] placeholder:text-[#9C9EC4] focus:border-[#FF8A1F] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block font-display text-xs font-bold text-[#2B2D5C]"
            >
              كلمة المرور
            </label>
            <input
              id="password"
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl bg-[#EEEAF5] border border-[#C5C2DF] px-4 py-3 text-sm text-right text-[#2B2D5C] placeholder:text-[#9C9EC4] focus:border-[#FF8A1F] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded accent-[#FF8A1F]"
              />
              <span className="font-medium text-[#35386E]">تذكر هذا الجهاز</span>
            </label>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="font-semibold text-[#A34800] hover:underline cursor-pointer"
            >
              نسيت كلمة المرور؟
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="flex items-start gap-2 rounded-2xl bg-[#E3F3EA] border border-[#27734D]/25 p-3 text-xs text-[#27734D]">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{info}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2B2D5C] px-5 py-3.5 text-sm font-bold text-[#F7F6FC] shadow-sm hover:bg-[#35386E] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Lock className="h-4 w-4 text-[#FF8A1F]" />
            <span>{loading ? "جاري الدخول..." : "دخول لوحة التحكم"}</span>
          </button>
        </form>

        {/* Back to Home */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#35386E] hover:text-[#2B2D5C]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة إلى صفحة الموقع الرئيسية</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
