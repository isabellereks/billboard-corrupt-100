"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { View } from "@/lib/types";

interface Props {
  view: View;
  onChange: (v: View) => void;
  rankProgress?: { done: number; total: number } | null;
}

const ITEMS: {
  id: View;
  label: string;
  icon: (active: boolean) => React.ReactNode;
}[] = [
  {
    id: "leaderboard",
    label: "Rankings",
    icon: (a) => <IconLeaderboard active={a} />,
  },
  { id: "vote", label: "Vote", icon: (a) => <IconVote active={a} /> },
];

export function DynamicIsland({ view, onChange, rankProgress }: Props) {
  const compact = view === "vote" && rankProgress && rankProgress.done > 0;

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-[32px] left-1/2 -translate-x-1/2 z-50"
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 400, damping: 32 }}
        className="flex items-stretch gap-[6px] p-[7px] rounded-full"
        style={{
          background: "rgba(232, 232, 237, 0.78)",
          backdropFilter: "blur(22px) saturate(180%)",
          WebkitBackdropFilter: "blur(22px) saturate(180%)",
          boxShadow: "var(--shadow-float)",
        }}
      >
        {ITEMS.map((item) => {
          const active = item.id === view;
          const showProgress = active && compact && item.id === "vote";
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              aria-pressed={active}
              className="relative flex-1 flex items-center justify-center gap-[8px] h-[48px] min-w-[140px] px-[44px] rounded-full text-[14px] font-medium tracking-[-0.01em]"
            >
              {active && (
                <motion.span
                  layoutId="island-active"
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: "var(--surface)",
                    boxShadow:
                      "0 1px 2px rgba(0,0,0,0.08), 0 1px 1px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)",
                    willChange: "transform",
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 520,
                    damping: 42,
                  }}
                />
              )}
              <span
                className="relative z-10 flex items-center gap-[8px]"
                style={{
                  color: active ? "var(--ink)" : "var(--ink-2)",
                }}
              >
                <span className="w-[15px] h-[15px] flex items-center justify-center">
                  {item.icon(active)}
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  {showProgress ? (
                    <motion.span
                      key="progress"
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 4 }}
                      transition={{ duration: 0.2 }}
                      className="font-mono tabular text-[12px]"
                    >
                      {rankProgress!.done}/{rankProgress!.total}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="label"
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 4 }}
                      transition={{ duration: 0.2 }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
          );
        })}
      </motion.div>
    </nav>
  );
}

function IconLeaderboard({ active }: { active: boolean }) {
  const c = active ? "var(--ink)" : "var(--ink-2)";
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 15 15"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="9" width="2.4" height="4" rx="0.6" fill={c} />
      <rect x="6.3" y="5.5" width="2.4" height="7.5" rx="0.6" fill={c} />
      <rect x="10.6" y="2" width="2.4" height="11" rx="0.6" fill={c} />
    </svg>
  );
}

function IconVote({ active }: { active: boolean }) {
  const c = active ? "var(--ink)" : "var(--ink-2)";
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 15 15"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 7.5L6.5 10.5L11.5 4.5"
        stroke={c}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
