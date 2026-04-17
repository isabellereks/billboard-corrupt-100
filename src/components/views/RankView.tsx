"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Politician, Section } from "@/lib/types";
import { ComparisonCards } from "../ComparisonCards";
import { Receipt, type ReceiptEntry, type ReceiptStats } from "../Receipt";
import { ShareActions } from "../ShareActions";
import { pairKey, pickNextPair, update as eloUpdate } from "@/lib/elo";
import { reportVote, useCrowd } from "@/lib/useCrowd";

const TARGET_COMPARISONS = 30;

export function RankView({
  politicians,
  section,
  onProgress,
}: {
  politicians: Politician[];
  section: Section;
  onProgress: (p: { done: number; total: number } | null) => void;
}) {
  const pool = useMemo(
    () => politicians.filter((p) => p.section === section),
    [politicians, section],
  );
  const crowd = useCrowd();

  const [elos, setElos] = useState<Record<string, number>>(() => {
    const out: Record<string, number> = {};
    for (const p of pool) out[p.id] = 1500;
    return out;
  });
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const [pickedSide, setPickedSide] = useState<0 | 1 | null>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const pair = useMemo(() => {
    const arr = pool.map((p) => ({ id: p.id, elo: elos[p.id] ?? 1500 }));
    const next = pickNextPair(arr, seen);
    if (!next) return null;
    return [pool[next[0]], pool[next[1]]] as [Politician, Politician];
  }, [pool, elos, seen]);

  const done = seen.size;
  const done_capped = Math.min(done, TARGET_COMPARISONS);
  const pct = Math.min(100, Math.round((done / TARGET_COMPARISONS) * 100));
  const finalized = done >= TARGET_COMPARISONS;

  useEffect(() => {
    onProgress(
      done > 0 && !finalized
        ? { done: done_capped, total: TARGET_COMPARISONS }
        : null,
    );
  }, [done, done_capped, finalized, onProgress]);

  const onPick = useCallback(
    (side: 0 | 1) => {
      if (!pair || pickedSide !== null) return;
      setPickedSide(side);
      const [a, b] = pair;
      const winner = side === 0 ? a : b;
      const loser = side === 0 ? b : a;
      reportVote(winner.id, loser.id);
      window.setTimeout(() => {
        setElos((prev) => {
          const next = { ...prev };
          const u = eloUpdate(prev[winner.id], prev[loser.id]);
          next[winner.id] = u.winner;
          next[loser.id] = u.loser;
          return next;
        });
        setSeen((prev) => {
          const next = new Set(prev);
          next.add(pairKey(a.id, b.id));
          return next;
        });
        setPickedSide(null);
      }, 200);
    },
    [pair, pickedSide],
  );

  const reset = useCallback(() => {
    const out: Record<string, number> = {};
    for (const p of pool) out[p.id] = 1500;
    setElos(out);
    setSeen(new Set());
    setPickedSide(null);
  }, [pool]);

  // skip the current pair without recording an Elo update — advances by
  // inserting the pair key into `seen` so `pickNextPair` moves on.
  const skipPair = useCallback(() => {
    if (!pair || pickedSide !== null) return;
    setSeen((prev) => {
      const next = new Set(prev);
      next.add(pairKey(pair[0].id, pair[1].id));
      return next;
    });
  }, [pair, pickedSide]);

  const touched = useMemo(() => {
    return pool
      .filter((p) => (elos[p.id] ?? 1500) !== 1500)
      .sort((a, b) => elos[b.id] - elos[a.id]);
  }, [pool, elos]);

  const receiptEntries: ReceiptEntry[] = useMemo(() => {
    return touched.slice(0, 10).map((p, i) => ({
      rank: i + 1,
      politician: p,
      score: personalScore(elos[p.id] ?? 1500, elos),
    }));
  }, [touched, elos]);

  const stats: ReceiptStats | null = useMemo(() => {
    if (touched.length < 5) return null;
    const myOrder = touched.map((p) => p.id);
    const crowdOrder = [...pool]
      .sort(
        (a, b) => (crowd.elos[b.id] ?? 1500) - (crowd.elos[a.id] ?? 1500),
      )
      .map((p) => p.id);
    const objOrder = [...pool]
      .sort((a, b) => b.scores.composite - a.scores.composite)
      .map((p) => p.id);
    return {
      totalRanked: touched.length,
      communityAgreementPct: rankAgreement(myOrder, crowdOrder),
      objectiveAgreementPct: rankAgreement(myOrder, objOrder),
    };
  }, [touched, pool, crowd.elos]);

  const captureBlob = useCallback(async (): Promise<Blob> => {
    if (!receiptRef.current) throw new Error("receipt not mounted");
    const { default: html2canvas } = await import("html2canvas");
    const canvas = await html2canvas(receiptRef.current, {
      scale: 3,
      backgroundColor: null,
      useCORS: true,
    });
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("encode failed"))),
        "image/png",
      );
    });
  }, []);

  return (
    <section>
      <AnimatePresence mode="wait">
        {!finalized ? (
          <motion.div
            key="voting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <div className="mb-[24px]">
              <h2
                className="text-[32px] leading-[0.9] tracking-[-0.01em] text-ink uppercase"
                style={{ fontFamily: "var(--font-cond)" }}
              >
                Who&apos;s more corrupt?
              </h2>
            </div>

            {pair ? (
              <ComparisonCards
                pair={pair}
                onPick={onPick}
                pickedSide={pickedSide}
              />
            ) : (
              <div className="text-center text-[13px] text-ink-2 py-[40px]">
                You&apos;ve compared every pair. Nice.
              </div>
            )}

            <MusicProgress
              done={done_capped}
              total={TARGET_COMPARISONS}
              pct={pct}
              onRestart={reset}
              onSkip={skipPair}
              canRestart={done > 0}
              canSkip={!!pair && pickedSide === null}
            />
          </motion.div>
        ) : (
          <motion.div
            key="receipt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-[20px]">
              <h2 className="text-[22px] font-semibold tracking-[-0.02em] leading-tight text-ink">
                Your Corruption Index
              </h2>
              <p className="mt-[4px] text-[13px] text-ink-2">
                {stats
                  ? `${stats.communityAgreementPct.toFixed(0)}% agreement with the crowd · ${stats.objectiveAgreementPct.toFixed(0)}% with the data.`
                  : "Your picks, ranked."}
              </p>
            </div>

            {/* printer slot */}
            <div
              aria-hidden
              className="h-[2px] mx-auto mb-[2px] rounded-full"
              style={{
                width: 72,
                background:
                  "linear-gradient(90deg, transparent, var(--ink-4), transparent)",
              }}
            />

            <PrintWrapper>
              <Receipt
                ref={receiptRef}
                entries={receiptEntries}
                stats={stats}
                finalized
              />
            </PrintWrapper>

            <div className="mt-[28px]">
              <ShareActions
                entries={receiptEntries}
                stats={stats}
                captureBlob={captureBlob}
              />
            </div>

            <div className="mt-[18px] flex justify-center">
              <motion.button
                onClick={reset}
                whileTap={{ scale: 0.97 }}
                className="h-[40px] px-[28px] rounded-[12px] text-[13px] font-semibold text-ink transition-colors duration-150 ease-out"
                style={{
                  background:
                    "linear-gradient(180deg, #fff 0%, #f2f0ed 100%)",
                  boxShadow:
                    "0 1px 3px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)",
                }}
              >
                Rank again
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

// The "printer" — wraps the receipt and animates it emerging from a slot at
// the top. We use clip-path so the receipt's natural height determines the
// wrapper height and we don't need JS measurements.
function PrintWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ clipPath: "inset(0 0 100% 0)", y: -8 }}
      animate={{ clipPath: "inset(0 0 0% 0)", y: 0 }}
      transition={{
        clipPath: {
          duration: 2.8,
          ease: [0.05, 0.5, 0.2, 1],
          times: [0, 0.3, 0.5, 0.65, 0.8, 1],
        },
        y: { duration: 2.8, ease: [0.05, 0.5, 0.2, 1] },
      }}
      style={{ willChange: "clip-path, transform" }}
    >
      {children}
    </motion.div>
  );
}

function MusicProgress({
  done,
  total,
  pct,
  onRestart,
  onSkip,
  canRestart,
  canSkip,
}: {
  done: number;
  total: number;
  pct: number;
  onRestart: () => void;
  onSkip: () => void;
  canRestart: boolean;
  canSkip: boolean;
}) {
  return (
    <div className="mt-[24px]">
      {/* progress bar */}
      <div
        className="relative h-[6px] rounded-full overflow-hidden"
        style={{ background: "var(--chip-track)" }}
      >
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ background: "var(--brand-red)" }}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 140, damping: 24 }}
        />
      </div>

      {/* labels + controls */}
      <div className="mt-[12px] flex items-center justify-between">
        <span className="font-mono tabular text-[12px] font-medium text-ink-2">
          {done} of {total}
        </span>
        <div className="flex items-center gap-[8px]">
          <SmallButton
            onClick={onRestart}
            disabled={!canRestart}
            label="Restart"
          >
            <SkipBackIcon />
          </SmallButton>
          <SmallButton
            onClick={onSkip}
            disabled={!canSkip}
            label="Skip pair"
          >
            <SkipForwardIcon />
          </SmallButton>
        </div>
      </div>
    </div>
  );
}

function SmallButton({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      whileTap={{ scale: 0.9 }}
      className="w-[32px] h-[32px] flex items-center justify-center rounded-full hover:bg-surface-2 transition-colors duration-150 ease-out disabled:opacity-25"
    >
      {children}
    </motion.button>
  );
}

function SkipBackIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4 3h1.5v10H4zM6.5 8l6 4.5v-9z" />
    </svg>
  );
}

function SkipForwardIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M10.5 3H12v10h-1.5zM3.5 3.5v9l6-4.5z" />
    </svg>
  );
}

function personalScore(elo: number, all: Record<string, number>): number {
  const values = Object.values(all);
  const max = Math.max(...values);
  const min = Math.min(...values);
  if (max === min) return 50;
  return 40 + ((elo - min) / (max - min)) * 55;
}

function rankAgreement(a: string[], b: string[]): number {
  const shared = a.filter((x) => b.includes(x));
  if (shared.length < 2) return 0;
  const rankB = new Map(b.map((x, i) => [x, i]));
  let concordant = 0;
  let total = 0;
  for (let i = 0; i < shared.length; i++) {
    for (let j = i + 1; j < shared.length; j++) {
      const bi = rankB.get(shared[i])!;
      const bj = rankB.get(shared[j])!;
      if ((i < j && bi < bj) || (i > j && bi > bj)) concordant++;
      total++;
    }
  }
  return total === 0 ? 0 : (concordant / total) * 100;
}
