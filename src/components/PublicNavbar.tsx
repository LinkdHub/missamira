"use client";

import { useEffect, useState } from "react";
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-[#FAF9FD] transition-[box-shadow,border-color] duration-300 ${
        scrolled
          ? "border-[#C5C2DF] shadow-[0_8px_24px_-12px_rgb(43_45_92/0.25)]"
          : "border-[#C5C2DF]/60"
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <BrandLogo priority />

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-5">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link text-xs font-semibold text-[#35386E] hover:text-[#FF8A1F] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/register"
            className="btn-press btn-shine hidden sm:inline-flex items-center justify-center rounded-xl bg-[#FF8A1F] px-4 py-2 text-xs font-bold text-[#2B2D5C] shadow-sm hover:shadow-md"
          >
            احجز مكانك الآن
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="btn-press relative flex md:hidden h-10 w-10 items-center justify-center rounded-xl bg-[#EEEAF5] text-[#2B2D5C] hover:bg-[#D8D3E6]"
          >
            <Menu
              className={`absolute h-5 w-5 transition-all duration-300 ${
                menuOpen
                  ? "rotate-90 scale-50 opacity-0"
                  : "rotate-0 scale-100 opacity-100"
              }`}
            />
            <X
              className={`absolute h-5 w-5 transition-all duration-300 ${
                menuOpen
                  ? "rotate-0 scale-100 opacity-100"
                  : "-rotate-90 scale-50 opacity-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="animate-drawer md:hidden border-t border-[#E7E3F2] bg-[#FAF9FD] px-4 py-4 space-y-2">
          {NAV_LINKS.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="animate-rise block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#2B2D5C] hover:bg-[#EEEAF5] hover:text-[#A34800] transition-colors"
              style={{ animationDelay: `${60 + i * 55}ms` }}
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2">
            <Link
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="animate-rise btn-press flex w-full items-center justify-center rounded-xl bg-[#FF8A1F] py-2.5 text-xs font-bold text-[#2B2D5C]"
              style={{ animationDelay: `${60 + NAV_LINKS.length * 55}ms` }}
            >
              احجز مكانك الآن
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
