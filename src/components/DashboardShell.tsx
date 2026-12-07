"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Users,
  CalendarCheck,
  Wallet,
  Layers,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface DashboardShellProps {
  title: string;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
}

const TABS = [
  { href: "/dashboard/students", label: "الطلبة", icon: Users },
  { href: "/dashboard/attendance", label: "الغياب", icon: CalendarCheck },
  { href: "/dashboard/subscriptions", label: "الاشتراكات", icon: Wallet },
  { href: "/dashboard/packages", label: "الباقات", icon: Layers },
];

export function DashboardShell({
  title,
  backHref,
  backLabel = "الرئيسية",
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/dashboard/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#D8D3E6] text-[#2B2D5C] flex flex-col pb-24 md:pb-8">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#C5C2DF]/70 bg-[#FAF9FD]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2B2D5C] text-[#FF8A1F] font-display text-base font-extrabold"
            >
              أ
            </Link>

            {backHref ? (
              <Link
                href={backHref}
                className="inline-flex items-center gap-1 rounded-xl bg-[#EEEAF5] px-3 py-1.5 text-xs font-bold text-[#2B2D5C] hover:bg-[#D8D3E6] transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5" />
                <span>{backLabel}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEEAF5] px-3 py-1.5 text-xs font-bold text-[#2B2D5C] hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>خروج</span>
              </button>
            )}
          </div>

          {/* Desktop Quick Nav */}
          <nav className="hidden md:flex items-center gap-1.5">
            <Link
              href="/dashboard"
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                pathname === "/dashboard"
                  ? "bg-[#2B2D5C] text-[#F7F6FC]"
                  : "text-[#35386E] hover:bg-[#EEEAF5]"
              }`}
            >
              الرئيسية
            </Link>
            {TABS.map((tab) => {
              const active = pathname.startsWith(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#2B2D5C] text-[#F7F6FC]"
                      : "text-[#35386E] hover:bg-[#EEEAF5]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <span className="rounded-full bg-[#FFEAD6] px-3 py-1 text-xs font-bold text-[#A34800]">
            {title}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6">
        {children}
      </main>

      {/* Mobile Persistent Bottom Tabbar */}
      <nav
        aria-label="التنقل السفلي"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#C5C2DF] bg-[#FAF9FD]/95 backdrop-blur-md px-2 py-2"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {TABS.map((tab) => {
            const active = pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition-colors ${
                  active
                    ? "bg-[#2B2D5C] text-[#FF8A1F]"
                    : "text-[#484A7A] hover:bg-[#EEEAF5]"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
