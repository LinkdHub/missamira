"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { href: "#about", label: "مين هي ميس أميرة؟" },
  { href: "#journey", label: "نظام الدراسة" },
  { href: "#services", label: "المميزات" },
  { href: "#pricing", label: "الباقات والأسعار" },
  { href: "#faq", label: "الأسئلة الشائعة" },
];

export function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#C5C2DF]/60 bg-[#FAF9FD]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <BrandLogo priority />

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-5">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-semibold text-[#35386E] hover:text-[#FF8A1F] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/register"
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#FF8A1F] px-4 py-2 text-xs font-bold text-[#2B2D5C] shadow-sm hover:opacity-95 transition-opacity"
          >
            احجز مكانك الآن
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="flex md:hidden h-10 w-10 items-center justify-center rounded-xl bg-[#EEEAF5] text-[#2B2D5C] hover:bg-[#D8D3E6] transition-colors"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#E7E3F2] bg-[#FAF9FD] px-4 py-4 space-y-2">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#2B2D5C] hover:bg-[#EEEAF5]"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2">
            <Link
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center justify-center rounded-xl bg-[#FF8A1F] py-2.5 text-xs font-bold text-[#2B2D5C]"
            >
              احجز مكانك الآن
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
