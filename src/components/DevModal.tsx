"use client";

import { useEffect } from "react";
import { X, MessageCircle, Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import { buildWhatsAppLink, DEVELOPER_WHATSAPP } from "@/lib/whatsapp";

interface DevModalProps {
  open: boolean;
  onClose: () => void;
}

const SKILLS = [
  "الذكاء الاصطناعي",
  "أنظمة وتطبيقات",
  "تطوير المواقع",
  "حلول رقمية",
];

export function DevModal({ open, onClose }: DevModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const waHref = buildWhatsAppLink(
    DEVELOPER_WHATSAPP,
    "السلام عليكم م. زياد، تواصلت معك بخصوص تطوير موقع / تطبيق."
  );

  return (
    <div
      className="animate-fade fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B2D5C]/70 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="معلومات المطور زياد حسن"
    >
      <div
        className="animate-pop w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FAF9FD] p-6 shadow-2xl border border-[#E7E3F2] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet handle (mobile) */}
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#D8D3E6] sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2B2D5C] text-[#FF8A1F] font-display text-lg font-extrabold">
              ZH
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#2B2D5C]">
                زياد حسن · Ziad Hassan
              </h3>
              <p className="text-xs font-medium text-[#484A7A]">
                مهندس برمجيات ومطوّر مواقع
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEEAF5] text-[#2B2D5C] hover:bg-[#D8D3E6] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* About card */}
        <div className="rounded-2xl bg-[#EEEAF5] p-4 mb-4">
          <h4 className="font-display text-sm font-bold text-[#2B2D5C] mb-1.5">
            نبذة عن المطور
          </h4>
          <p className="text-xs leading-relaxed text-[#35386E] mb-3">
            مهندس برمجيات ومطوّر مواقع، أساعد أصحاب المشاريع والأعمال على بناء
            مواقع وتطبيقات عملية وسهلة الاستخدام تخدم أهدافهم وتمنح زوّارهم تجربة
            مميزة، مع اهتمام خاص بحلول الذكاء الاصطناعي.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SKILLS.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-[#FFEAD6] px-2.5 py-1 text-[11px] font-semibold text-[#A34800]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Primary WhatsApp CTA */}
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#27734D] px-4 py-3 text-sm font-bold text-[#F7F6FC] shadow-sm hover:opacity-95 transition-opacity mb-4"
        >
          <MessageCircle className="h-4 w-4" />
          <span>تواصل عبر واتساب · +201006403927</span>
        </a>

        {/* Contact details card */}
        <div className="rounded-2xl bg-[#EEEAF5] divide-y divide-[#D8D3E6] mb-4">
          <a
            href="mailto:zeyad.h.abaza@gmail.com"
            className="flex items-center justify-between p-3.5 hover:bg-[#E7E3F2] rounded-t-2xl transition-colors"
          >
            <div>
              <p className="text-[11px] text-[#484A7A]">
                البريد الإلكتروني (اضغط للإرسال)
              </p>
              <p className="text-xs font-semibold text-[#2B2D5C]" dir="ltr">
                zeyad.h.abaza@gmail.com
              </p>
            </div>
            <Mail className="h-4 w-4 text-[#35386E]" />
          </a>
          <a
            href="tel:+201006403927"
            className="flex items-center justify-between p-3.5 hover:bg-[#E7E3F2] transition-colors"
          >
            <div>
              <p className="text-[11px] text-[#484A7A]">رقم الهاتف</p>
              <p className="text-xs font-semibold text-[#2B2D5C]" dir="ltr">
                +20 100 640 3927
              </p>
            </div>
            <Phone className="h-4 w-4 text-[#35386E]" />
          </a>
          <div className="flex items-center justify-between p-3.5">
            <div>
              <p className="text-[11px] text-[#484A7A]">الموقع</p>
              <p className="text-xs font-semibold text-[#2B2D5C]">
                الإسكندرية، مصر · Alexandria, Egypt
              </p>
            </div>
            <MapPin className="h-4 w-4 text-[#35386E]" />
          </div>
        </div>

        {/* Social links row */}
        <div className="grid grid-cols-3 gap-2">
          <a
            href="https://ziadhassan.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 rounded-xl bg-[#2B2D5C] py-2.5 text-xs font-semibold text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
          >
            <span>Portfolio</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://www.linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 rounded-xl bg-[#2B2D5C] py-2.5 text-xs font-semibold text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
          >
            <span>LinkedIn</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://www.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 rounded-xl bg-[#2B2D5C] py-2.5 text-xs font-semibold text-[#F7F6FC] hover:bg-[#35386E] transition-colors"
          >
            <span>Facebook</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
