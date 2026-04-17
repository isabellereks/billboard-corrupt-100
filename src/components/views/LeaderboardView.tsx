"use client";

import { useEffect, useMemo, useState } from "react";
import type { Politician, Section } from "@/lib/types";
import { Leaderboard, type LeaderboardEntry } from "../Leaderboard";
import { useCrowd } from "@/lib/useCrowd";

const BLEND_KEY = "bc100:crowd-blend";
const DEFAULT_BLEND = 50;

export function LeaderboardView({
  politicians,
  section,
}: {
  politicians: Politician[];
  section: Section;
}) {
  const crowd = useCrowd();
  const [blend, setBlend] = useState(DEFAULT_BLEND);

  useEffect(() => {
    const saved = window.localStorage.getItem(BLEND_KEY);
    if (saved)
      setBlend(
        Math.max(0, Math.min(100, parseInt(saved, 10) || DEFAULT_BLEND)),
      );
  }, []);
  useEffect(() => {
    window.localStorage.setItem(BLEND_KEY, String(blend));
  }, [blend]);

  const pool = useMemo(
    () => politicians.filter((p) => p.section === section),
    [politicians, section],
  );

  const entries = useMemo<LeaderboardEntry[]>(() => {
    const w = blend / 100;
    const composites = pool.map((p) => p.scores.composite);
    const cMin = Math.min(...composites);
    const cMax = Math.max(...composites);

    const elos = pool.map((p) => crowd.elos[p.id] ?? 1500);
    const eMin = Math.min(...elos);
    const eMax = Math.max(...elos);

    const norm = (x: number, lo: number, hi: number) =>
      hi === lo ? 50 : ((x - lo) / (hi - lo)) * 100;

    const scored = pool.map((p) => {
      const elo = crowd.elos[p.id] ?? 1500;
      const eloNorm = norm(elo, eMin, eMax);
      const compNorm = norm(p.scores.composite, cMin, cMax);
      const blended = w * eloNorm + (1 - w) * compNorm;
      return { p, blended };
    });

    const byBlended = [...scored].sort((a, b) => b.blended - a.blended);
    const dataRank = new Map<string, number>();
    [...pool]
      .sort((a, b) => b.scores.composite - a.scores.composite)
      .forEach((p, i) => dataRank.set(p.id, i + 1));

    return byBlended.map(({ p, blended }, i) => {
      const crowdRank = i + 1;
      const objRank = dataRank.get(p.id) ?? crowdRank;
      return {
        politician: p,
        score: 40 + (blended / 100) * 55,
        weeksOnChart: p.weeksOnChart,
        peakPosition: p.peakPosition,
        delta: -p.delta,
        isNew: p.isNew,
        divergence: crowdRank - objRank,
      };
    });
  }, [pool, crowd.elos, blend]);

  const totalVotes = crowd.totalVotes;

  const showDivergence = blend > 0;

  return (
    <section>
      <div className="mb-[24px]">
        <h2 className="text-[28px] font-bold tracking-[-0.03em] text-ink leading-[1.1]">
          Corruption Rankings
        </h2>
        <p className="mt-[8px] text-[15px] text-ink-3">
          {totalVotes > 0
            ? `${pool.length} politicians · ${totalVotes.toLocaleString()} crowd votes`
            : `${pool.length} politicians · scored across six dimensions`}
        </p>
      </div>

      <BlendSlider value={blend} onChange={setBlend} />

      <Leaderboard entries={entries} showDivergence={showDivergence} />
    </section>
  );
}

function BlendSlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mb-[28px]">
      <div className="flex items-center justify-between mb-[8px]">
        <label
          htmlFor="crowd-blend"
          className="font-mono text-[10.5px] font-semibold text-ink-3 tracking-[0.12em] uppercase"
        >
          Crowd influence
        </label>
        <span className="font-mono tabular text-[11px] text-ink-2">
          {value}% crowd · {100 - value}% data
        </span>
      </div>
      <input
        id="crowd-blend"
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        className="w-full accent-[var(--brand-red)]"
        aria-label="Blend weight: crowd vs data"
      />
    </div>
  );
}
