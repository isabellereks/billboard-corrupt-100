"use client";

import { motion } from "framer-motion";
import type { Politician } from "@/lib/types";
import { MovementArrow } from "./MovementArrow";

interface Props {
  rank: number;
  politician: Politician;
  score: number;
  weeksOnChart: number;
  peakPosition: number;
  delta: number;
  isNew: boolean;
  divergence?: number | null;
  index?: number;
}

export function LeaderboardRow({
  rank,
  politician: p,
  score,
  delta,
  isNew,
  divergence = null,
  index = 0,
}: Props) {
  const top3 = rank <= 3;

  return (
    <motion.div
      aria-label={`${p.name}, rank ${rank}, score ${score.toFixed(1)}`}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, delay: Math.min(index, 20) * 0.018 }}
      className="w-full grid items-center px-[20px] py-[16px] hover:bg-surface-2/60"
      style={{
        gridTemplateColumns:
          divergence !== null
            ? "40px 28px 1fr auto auto"
            : "40px 28px 1fr auto",
        gap: 12,
      }}
    >
      {/* rank */}
      <span role="cell" className="flex items-center justify-center">
        {top3 ? (
          <span
            className="w-[32px] h-[32px] rounded-full flex items-center justify-center font-mono tabular text-[14px] font-bold text-white leading-none"
            style={{ background: "var(--brand-red)" }}
          >
            {rank}
          </span>
        ) : (
          <span className="font-mono tabular text-[17px] font-medium text-ink-3 leading-none">
            {rank}
          </span>
        )}
      </span>

      {/* movement */}
      <span role="cell" className="flex justify-center">
        <MovementArrow delta={delta} isNew={isNew} />
      </span>

      {/* politician info */}
      <span role="cell" className="flex flex-col min-w-0">
        <span className="text-[16px] font-medium text-ink truncate tracking-[-0.01em]">
          {p.name}
        </span>
        <span className="mt-[5px] text-[13px] text-ink-3">
          {p.section === "admin"
            ? p.title || "Admin"
            : `${p.party} · ${p.state}`}
        </span>
      </span>

      {/* divergence */}
      {divergence !== null && (
        <span
          role="cell"
          className="font-mono tabular text-[14px] font-semibold text-right"
          style={{
            color:
              divergence === 0
                ? "var(--ink-3)"
                : divergence < 0
                  ? "var(--up)"
                  : "var(--down)",
          }}
        >
          {divergence > 0
            ? `+${divergence}`
            : divergence === 0
              ? "—"
              : divergence}
        </span>
      )}

      {/* score */}
      <span role="cell" className="flex items-center">
        <span className="font-mono tabular text-[18px] font-semibold text-ink leading-none">
          {score.toFixed(1)}
        </span>
      </span>
    </motion.div>
  );
}
