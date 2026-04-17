"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Mode = "data" | "crowd";

interface Dimension {
  label: string;
  pct: number;
  description: string;
  sources: string;
}

const DIMENSIONS: Dimension[] = [
  {
    label: "Donor capture",
    pct: 25,
    description:
      "Cross-references voting records against donor industry interests. Scored on PAC and corporate donations, alignment with top-donor industries, and donor concentration.",
    sources: "OpenSecrets · FEC filings · VoteSmart",
  },
  {
    label: "Scandal record",
    pct: 20,
    description:
      "Documented ethics violations, investigations, and legal issues — weighted by severity (criminal charges, ethics investigations, federal agency action, censure, credible journalism).",
    sources: "Congressional Ethics records · DOJ · investigative outlets",
  },
  {
    label: "Wealth growth",
    pct: 20,
    description:
      "Net-worth trajectory during time in office vs. what salary alone would predict. Flags outsized accumulation.",
    sources: "Congressional financial disclosures · OpenSecrets Personal Finances",
  },
  {
    label: "Stock trading",
    pct: 15,
    description:
      "Volume of individual trades vs. index or blind-trust equivalents, timing correlation with committee-relevant legislation, and returns vs. market benchmark.",
    sources: "Capitol Trades · Senate/House PTRs · Quiver Quantitative",
  },
  {
    label: "Constituent alignment",
    pct: 15,
    description:
      "How often a member's voting record diverges from state or district-level polling on major issues.",
    sources: "VoteSmart · Pew Research · state-level polls",
  },
  {
    label: "Transparency",
    pct: 5,
    description:
      "Voluntary disclosures beyond minimum requirements — releasing tax returns, using blind trusts, supporting STOCK Act enforcement, co-sponsoring transparency legislation.",
    sources: "Public statements · voluntary disclosures · bill co-sponsorships",
  },
];

export function MethodologyCard({
  mode,
  totalVotes,
  totalPoliticians,
}: {
  mode: Mode;
  totalVotes?: number;
  totalPoliticians?: number;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div
      className="rounded-[16px] bg-surface"
      style={{ boxShadow: "0 0 0 0.5px var(--line)" }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-[12px] px-[32px] py-[18px] rounded-t-[16px] text-left hover:bg-surface-2/60 transition-colors duration-150 ease-out"
        style={!open ? { borderRadius: "16px" } : undefined}
      >
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-ink-3 tracking-[0.1em] uppercase">
            How we rank
          </div>
          <div className="mt-[10px] text-[13.5px] text-ink leading-snug">
            {mode === "data" ? (
              <>
                Six dimensions weighted into a{" "}
                <span className="font-semibold">composite 0–100</span>.
              </>
            ) : (
              <>
                Pairwise Elo — starting rating{" "}
                <span className="font-mono font-semibold">1500</span>, K-factor{" "}
                <span className="font-mono font-semibold">32</span>.
              </>
            )}
          </div>
        </div>
        <Chevron open={open} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            {mode === "data" ? (
              <>
                {/* stacked-weight visualization */}
                <div
                  className="px-[32px] pt-[20px] pb-[22px]"
                  style={{ borderTop: "0.5px solid var(--line)" }}
                >
                  <div
                    className="relative flex h-[10px] rounded-full overflow-hidden"
                    style={{ background: "var(--surface-2)" }}
                    aria-label="dimension weights"
                  >
                    {DIMENSIONS.map((d, i) => (
                      <div
                        key={d.label}
                        title={`${d.label} · ${d.pct}%`}
                        style={{
                          width: `${d.pct}%`,
                          background: shadeFor(i),
                          boxShadow:
                            i < DIMENSIONS.length - 1
                              ? "inset -1px 0 0 0 var(--surface)"
                              : undefined,
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-[10px] flex items-baseline justify-between">
                    <span className="text-[11px] text-ink-3 font-medium">
                      6 dimensions
                    </span>
                    <span className="font-mono tabular text-[11px] font-semibold text-ink">
                      100%
                    </span>
                  </div>
                </div>

                {/* divider */}
                <div style={{ height: 0.5, background: "var(--line)" }} />

                {/* dimension rows */}
                <div className="rounded-b-[16px] overflow-hidden">
                  {DIMENSIONS.map((d, i) => (
                    <DimensionRow
                      key={d.label}
                      dimension={d}
                      isLast={i === DIMENSIONS.length - 1}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div style={{ borderTop: "0.5px solid var(--line)" }}>
                <CrowdExplainer
                  totalVotes={totalVotes}
                  totalPoliticians={totalPoliticians}
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DimensionRow({
  dimension,
  isLast,
}: {
  dimension: Dimension;
  isLast: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      style={!isLast ? { borderBottom: "0.5px solid var(--line)" } : undefined}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`w-full flex items-center gap-[16px] px-[32px] py-[22px] text-left hover:bg-surface-2/60 transition-colors duration-150 ease-out ${isLast ? "rounded-b-[16px]" : ""}`}
      >
        <span className="text-[13.5px] font-medium text-ink flex-1 min-w-0 truncate tracking-[-0.005em]">
          {dimension.label}
        </span>
        <span className="font-mono tabular text-[12.5px] font-semibold text-ink w-[34px] text-right shrink-0">
          {dimension.pct}%
        </span>
        <Chevron open={open} small />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="px-[32px] pb-[22px] pt-[4px]">
              <p className="text-[12.5px] text-ink-2 leading-relaxed">
                {dimension.description}
              </p>
              <div className="mt-[12px] text-[11px] font-medium text-ink-3 tracking-[0.04em]">
                {dimension.sources}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CrowdExplainer({
  totalVotes,
  totalPoliticians,
}: {
  totalVotes?: number;
  totalPoliticians?: number;
}) {
  return (
    <div className="px-[32px] py-[26px] space-y-[16px] text-[12.5px] text-ink-2 leading-relaxed">
      <p>
        Every vote updates two Elo ratings. Smart pairing prioritizes matchups
        where the ranking is most uncertain — closest ratings, fewest
        comparisons so far.
      </p>
      <p>
        Movement arrows reflect shifts in public perception since last week,
        not shifts in underlying data.
      </p>
      <div className="grid grid-cols-2 gap-x-[22px] gap-y-[14px] pt-[6px]">
        {typeof totalVotes === "number" && (
          <Stat label="Votes logged" value={totalVotes.toLocaleString()} />
        )}
        {typeof totalPoliticians === "number" && (
          <Stat label="Politicians" value={String(totalPoliticians)} />
        )}
        <Stat label="Starting Elo" value="1500" />
        <Stat label="K-factor" value="32" />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col leading-tight">
      <span className="text-[10px] font-medium text-ink-3 tracking-[0.08em] uppercase">
        {label}
      </span>
      <span className="mt-[5px] font-mono tabular text-[14px] font-semibold text-ink">
        {value}
      </span>
    </div>
  );
}

function Chevron({ open, small }: { open: boolean; small?: boolean }) {
  const size = small ? 11 : 12;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      className="shrink-0 transition-transform duration-200 ease-out"
      style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
    >
      <path
        d="M3 4.5l3 3 3-3"
        stroke="var(--ink-2)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// Grayscale ramp: biggest weight darkest, smallest lightest. Ties to --ink.
function shadeFor(i: number): string {
  const ramp = [
    "var(--weight-1)",
    "var(--weight-2)",
    "var(--weight-3)",
    "var(--weight-4)",
    "var(--weight-5)",
    "var(--weight-6)",
  ];
  return ramp[i] ?? "var(--weight-6)";
}
