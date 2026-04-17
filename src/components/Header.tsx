"use client";

import { currentChartWeekLabel } from "@/lib/utils";

export function Header() {
  return (
    <header className="relative">
      {/* "Billboard" wordmark — DM Sans, bold */}
      <div className="flex items-baseline">
        <span
          className="text-[26px] leading-none text-ink tracking-[-0.035em]"
          style={{
            fontFamily: "var(--font-display-brand)",
            fontWeight: 700,
          }}
        >
          Billboard
        </span>
      </div>

      {/* CORRUPT 100 — condensed industrial display */}
      <h1
        className="mt-[4px] leading-[0.86] tracking-[-0.01em]"
        style={{
          fontFamily: "var(--font-cond)",
          fontSize: "74px",
          fontWeight: 400,
        }}
      >
        <span style={{ color: "var(--brand-red)" }}>CORRUPT</span>{" "}
        <span className="inline-block text-ink">100</span>
      </h1>

      {/* masthead meta row */}
      <div className="mt-[14px] flex items-center gap-[10px]">
        <span className="font-mono text-[10px] font-medium tabular tracking-[0.1em] text-ink-2 uppercase">
          For week ending
        </span>
        <span className="font-mono text-[10px] font-semibold tabular tracking-[0.08em] text-ink uppercase">
          {currentChartWeekLabel().replace("WEEK OF ", "")}
        </span>
      </div>

      {/* masthead rule */}
      <div
        className="mt-[16px]"
        style={{ height: 0.5, background: "var(--line-strong)" }}
      />
    </header>
  );
}
