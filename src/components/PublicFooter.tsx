"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { DevModal } from "./DevModal";
import {
  buildRegistrationInquiryLink,
  MISS_AMIRA_PHONE_DISPLAY,
} from "@/lib/whatsapp";

export function PublicFooter() {
  const [devOpen, setDevOpen] = useState(false);

  return (
    <>
      <footer
        id="contact"
        className="bg-[#2B2D5C] text-[#F7F6FC] pt-12 pb-8 px-4"
      >
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-8 md:grid-cols-2 md:items-center pb-8 border-b border-[#484A7A]">
            <div className="space-y-4">
              <BrandLogo dark subtitle="مُدرّسة تكنولوجيا وذكاء اصطناعي" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-3 rounded-2xl bg-[#35386E] p-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#27734D]/25 text-[#6EE7B7]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] text-[#C5C2DF]">واتساب</p>
                    <p className="text-sm font-bold text-[#F7F6FC]" dir="ltr">
                      {MISS_AMIRA_PHONE_DISPLAY}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-[#35386E] p-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF8A1F]/20 text-[#FF8A1F]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] text-[#C5C2DF]">مكان الدراسة</p>
                    <p className="text-sm font-bold text-[#F7F6FC]">
                      يُحدد عند تأكيد الحجز
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3 md:justify-end">
              <Link
                href="/register"
                className="flex items-center justify-center rounded-2xl bg-[#FF8A1F] px-6 py-3.5 text-sm font-bold text-[#2B2D5C] shadow-md hover:opacity-95 transition-opacity"
              >
                احجز مكانك الآن
              </Link>
              <a
                href={buildRegistrationInquiryLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#27734D] px-6 py-3.5 text-sm font-bold text-[#F7F6FC] shadow-md hover:opacity-95 transition-opacity"
              >
                <MessageCircle className="h-4 w-4" />
                <span>تواصل واتساب</span>
              </a>
            </div>
          </div>

          <div className="pt-6 flex items-center justify-center text-xs text-[#C5C2DF]">
            <button
              type="button"
              onClick={() => setDevOpen(true)}
              className="hover:text-[#FF8A1F] transition-colors underline decoration-[#484A7A] underline-offset-4 cursor-pointer"
            >
              © 2026 تطوير وتصميم: م. زياد حسن · اضغط للتواصل
            </button>
          </div>
        </div>
      </footer>

      <DevModal open={devOpen} onClose={() => setDevOpen(false)} />
    </>
  );
}
