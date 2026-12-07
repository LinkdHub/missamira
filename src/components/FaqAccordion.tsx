"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { buildFaqItems } from "@/lib/faq";
import type { PackageRow } from "@/types/database";

interface FaqAccordionProps {
  packages: PackageRow[];
}

export function FaqAccordion({ packages }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqItems = buildFaqItems(packages);

  return (
    <div className="space-y-2.5">
      {faqItems.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        return (
          <div
            key={item.q}
            className={`rounded-2xl bg-[#FAF9FD] border overflow-hidden transition-all duration-300 ${
              isOpen
                ? "border-[#FF8A1F]/40 shadow-sm"
                : "border-[#E7E3F2] hover:border-[#C5C2DF]"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="btn-press flex w-full items-center justify-between gap-3 px-4 py-3.5 text-right active:scale-[0.99]"
            >
              <span className="font-display text-sm font-bold text-[#2B2D5C]">
                {item.q}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                  isOpen
                    ? "bg-[#FF8A1F] text-[#2B2D5C]"
                    : "bg-[#EEEAF5] text-[#2B2D5C]"
                }`}
              >
                <Plus
                  className={`h-4 w-4 transition-transform duration-300 ${
                    isOpen ? "rotate-[135deg]" : "rotate-0"
                  }`}
                />
              </span>
            </button>
            <div
              id={panelId}
              role="region"
              className="faq-panel"
              data-open={isOpen}
            >
              <div className="faq-panel-inner">
                <div className="faq-content border-t border-[#EEEAF5] px-4 py-3 text-xs sm:text-sm leading-relaxed text-[#484A7A] bg-[#FAF9FD]">
                  {item.a}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
