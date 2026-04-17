"use client";

import type { Section } from "@/lib/types";

const OPTIONS: { id: Section; label: string }[] = [
  { id: "congress", label: "Congress" },
  { id: "candidates", label: "Candidates" },
  { id: "admin", label: "Admin" },
];

export function FilterChips({
  value,
  onChange,
}: {
  value: Section;
  onChange: (s: Section) => void;
}) {
  return (
    <div role="group" aria-label="Section" className="flex gap-[12px]">
      {OPTIONS.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className="min-h-[56px] min-w-[120px] px-[40px] rounded-[16px] text-[16px] font-semibold tracking-[-0.01em] transition-all duration-200 ease-out active:scale-[0.97]"
            style={{
              background: active
                ? "linear-gradient(180deg, #a52228 0%, #7a171b 100%)"
                : "linear-gradient(180deg, #fff 0%, #f2f0ed 100%)",
              color: active ? "#fff" : "var(--brand-red)",
              boxShadow: active
                ? "0 1px 3px rgba(142,29,34,0.4), inset 0 1px 0 rgba(255,255,255,0.15)"
                : "0 1px 3px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
