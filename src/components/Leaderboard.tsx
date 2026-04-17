"use client";

import { LeaderboardRow } from "./LeaderboardRow";
import type { Politician } from "@/lib/types";

export interface LeaderboardEntry {
  politician: Politician;
  score: number;
  weeksOnChart: number;
  peakPosition: number;
  delta: number;
  isNew: boolean;
  divergence?: number | null;
}

export function Leaderboard({
  entries,
  showDivergence = false,
}: {
  entries: LeaderboardEntry[];
  showDivergence?: boolean;
}) {
  return (
    <div
      role="table"
      aria-label="Corruption rankings"
      className="rounded-[20px] bg-surface overflow-hidden"
      style={{
        boxShadow: "0 0 0 0.5px var(--line), 0 1px 3px rgba(0,0,0,0.03)",
      }}
    >
      <div role="rowgroup">
        {entries.map((e, i) => (
          <div
            key={e.politician.id}
            role="row"
            className={i === 0 ? "" : "border-t"}
            style={i === 0 ? undefined : { borderColor: "var(--line)" }}
          >
            <LeaderboardRow
              rank={i + 1}
              politician={e.politician}
              score={e.score}
              weeksOnChart={e.weeksOnChart}
              peakPosition={e.peakPosition}
              delta={e.delta}
              isNew={e.isNew}
              divergence={showDivergence ? (e.divergence ?? 0) : null}
              index={i}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
