"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { Politician } from "@/lib/types";
import { partyColor } from "@/lib/utils";

const CHAMBER_LABEL: Record<string, string> = {
  senate: "Sen.",
  house: "Rep.",
  executive: "",
};

const DIM_LABELS = [
  { key: "donorCapture", short: "DNR" },
  { key: "scandal", short: "SCD" },
  { key: "constituent", short: "CST" },
  { key: "wealthGrowth", short: "WLT" },
  { key: "stockTrading", short: "STK" },
  { key: "transparency", short: "TRN" },
] as const;

export function ComparisonCards({
  pair,
  onPick,
  pickedSide,
}: {
  pair: [Politician, Politician];
  onPick: (side: 0 | 1) => void;
  pickedSide: 0 | 1 | null;
}) {
  const pairKey = pair[0].id + "|" + pair[1].id;

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={pairKey}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24 }}
          className="grid grid-cols-2 gap-[16px]"
        >
          <VsCard
            politician={pair[0]}
            onClick={() => onPick(0)}
            isChosen={pickedSide === 0}
            isRejected={pickedSide === 1}
          />
          <VsCard
            politician={pair[1]}
            onClick={() => onPick(1)}
            isChosen={pickedSide === 1}
            isRejected={pickedSide === 0}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function VsCard({
  politician: p,
  onClick,
  isChosen,
  isRejected,
}: {
  politician: Politician;
  onClick: () => void;
  isChosen: boolean;
  isRejected: boolean;
}) {
  const initials = p.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

  const color = partyColor(p.party);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.025, y: -4 }}
      whileTap={{ scale: 0.975 }}
      animate={{
        scale: isChosen ? 1.015 : isRejected ? 0.97 : 1,
        opacity: isRejected ? 0.4 : 1,
      }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="relative flex flex-col min-w-0 rounded-[20px] bg-surface text-left overflow-hidden"
      style={{
        boxShadow:
          "0 2px 8px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)",
        willChange: "transform",
      }}
    >
      <div className="flex flex-col min-w-0 px-[20px] pt-[24px] pb-[20px]">
        {/* avatar + composite */}
        <div className="flex items-center justify-between gap-[12px]">
          <div
            className="w-[40px] h-[40px] rounded-full flex items-center justify-center font-semibold text-[14px] text-white shrink-0"
            style={{ background: color }}
          >
            {initials}
          </div>
          <div className="flex flex-col items-end leading-none shrink-0">
            <span className="font-mono tabular text-[22px] font-semibold text-ink tracking-[-0.02em]">
              {p.scores.composite.toFixed(1)}
            </span>
            <span className="mt-[5px] font-mono tabular text-[11px] font-medium text-ink-3 tracking-[0.08em] uppercase">
              composite
            </span>
          </div>
        </div>

        {/* name + meta */}
        <div className="mt-[16px] min-w-0">
          <div className="text-[16px] font-semibold text-ink tracking-[-0.005em] truncate">
            {p.name}
          </div>
          <div className="mt-[5px] text-[12px] font-medium text-ink-2 truncate">
            {p.section === "admin"
              ? truncate(p.title, 26)
              : `${p.party} · ${p.state} · ${CHAMBER_LABEL[p.chamber] ?? ""}`}
          </div>
          {p.yearsInOffice > 0 && (
            <div className="mt-[4px] text-[12px] font-medium text-ink-3">
              {p.yearsInOffice}y in office
            </div>
          )}
        </div>

        {/* 6-dim bar chart */}
        <div className="mt-[20px]">
          <div className="flex items-end gap-[6px] h-[28px]">
            {DIM_LABELS.map(({ key }) => {
              const v = p.scores[key as keyof typeof p.scores];
              const h = Math.max(3, Math.round((v / 100) * 28));
              return (
                <div
                  key={key}
                  className="flex-1 rounded-[2px]"
                  style={{
                    height: h,
                    background: `color-mix(in oklab, ${color} ${Math.round(
                      24 + v * 0.68,
                    )}%, var(--line-strong))`,
                  }}
                />
              );
            })}
          </div>
          <div className="mt-[8px] flex items-center gap-[6px]">
            {DIM_LABELS.map(({ short }) => (
              <span
                key={short}
                className="flex-1 text-center font-mono tabular text-[10px] font-medium text-ink-3 tracking-[0.06em]"
              >
                {short}
              </span>
            ))}
          </div>
        </div>

        {/* footer stats */}
        <div
          className="mt-[20px] pt-[16px] space-y-[14px] min-w-0"
          style={{ borderTop: "0.5px solid var(--line)" }}
        >
          <StackedStat
            label={p.section === "admin" ? "Prior industry" : "Top donor"}
            value={p.topDonorIndustry || "—"}
          />
          <StackedStat
            label="Ethics flags"
            value={`${p.ethicsFlags}`}
            accent={p.ethicsFlags >= 6 ? "warn" : undefined}
          />
        </div>
      </div>
    </motion.button>
  );
}

function StackedStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "warn";
}) {
  return (
    <div className="min-w-0">
      <div className="font-mono tabular text-[11px] font-medium text-ink-3 tracking-[0.06em] uppercase">
        {label}
      </div>
      <div
        className="mt-[4px] text-[14px] font-semibold tracking-[-0.005em] truncate"
        style={{ color: accent === "warn" ? "var(--up)" : "var(--ink)" }}
      >
        {value}
      </div>
    </div>
  );
}

function truncate(s: string, max: number): string {
  if (!s || s.length <= max) return s || "—";
  return s.slice(0, max - 1) + "…";
}
