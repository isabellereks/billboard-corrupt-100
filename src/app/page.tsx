"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Header } from "@/components/Header";
import { FilterChips } from "@/components/FilterChips";
import { DynamicIsland } from "@/components/DynamicIsland";
import { Footer } from "@/components/Footer";
import { LeaderboardView } from "@/components/views/LeaderboardView";
import { RankView } from "@/components/views/RankView";
import { POLITICIANS } from "@/data/politicians";
import type { Section, View } from "@/lib/types";

export default function Home() {
  const [view, setView] = useState<View>("leaderboard");
  const [section, setSection] = useState<Section>("congress");
  const [rankProgress, setRankProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);

  const handleProgress = useCallback(
    (p: { done: number; total: number } | null) => setRankProgress(p),
    [],
  );

  return (
    <div
      className="mx-auto min-h-dvh"
      style={{
        maxWidth: 540,
        padding: "36px 28px 160px",
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-[8px] focus:left-[8px] focus:z-50 focus:px-[12px] focus:py-[6px] focus:rounded-[8px] focus:bg-surface focus:text-ink focus:text-[13px] focus:font-medium"
        style={{ boxShadow: "0 0 0 0.5px var(--line)" }}
      >
        Skip to content
      </a>

      <Header />

      <div className="mt-[32px] mb-[36px] flex justify-center">
        <FilterChips value={section} onChange={setSection} />
      </div>

      <main id="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
          >
            {view === "leaderboard" && (
              <LeaderboardView politicians={POLITICIANS} section={section} />
            )}
            {view === "vote" && (
              <RankView
                key={section}
                politicians={POLITICIANS}
                section={section}
                onProgress={handleProgress}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      <DynamicIsland
        view={view}
        onChange={setView}
        rankProgress={rankProgress}
      />
    </div>
  );
}
