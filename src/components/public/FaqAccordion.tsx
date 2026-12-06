"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/seo";

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3.5">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="rounded-2xl bg-white border border-[#004540]/10 overflow-hidden transition-shadow hover:shadow-sm"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
            >
              <span
                className="text-base sm:text-lg font-bold text-[#15161C]"
                style={{ fontFamily: "var(--outfit-font)" }}
              >
                {item.question}
              </span>
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300"
                style={{
                  backgroundColor: isOpen ? "#004540" : "#F8F7F0",
                  color: isOpen ? "#FFE175" : "#004540",
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
              >
                <ChevronDown size={18} />
              </span>
            </button>
            {isOpen && (
              <div className="px-6 pb-5 pt-0 text-sm sm:text-[15.5px] text-[#383838] leading-relaxed border-t border-black/5">
                <p className="pt-4">{item.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
