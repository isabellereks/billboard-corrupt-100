"use client";

import { useEffect, useState } from "react";

export interface CrowdData {
  elos: Record<string, number>;
  voteCounts: Record<string, number>;
  totalVotes: number;
}

const EMPTY: CrowdData = { elos: {}, voteCounts: {}, totalVotes: 0 };

let cache: CrowdData | null = null;
let inflight: Promise<CrowdData> | null = null;
const listeners = new Set<(d: CrowdData) => void>();

async function fetchCrowd(): Promise<CrowdData> {
  if (inflight) return inflight;
  inflight = fetch("/api/crowd", { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<CrowdData>) : EMPTY))
    .catch(() => EMPTY)
    .then((d) => {
      cache = d;
      inflight = null;
      listeners.forEach((fn) => fn(d));
      return d;
    });
  return inflight;
}

export function reportVote(winnerId: string, loserId: string) {
  // optimistic: also patch cache so other subscribers see the change
  if (cache) {
    const w = cache.elos[winnerId] ?? 1500;
    const l = cache.elos[loserId] ?? 1500;
    const expWin = 1 / (1 + Math.pow(10, (l - w) / 400));
    const K = 32;
    const next: CrowdData = {
      elos: { ...cache.elos, [winnerId]: w + K * (1 - expWin), [loserId]: l + K * (0 - expWin) },
      voteCounts: {
        ...cache.voteCounts,
        [winnerId]: (cache.voteCounts[winnerId] ?? 0) + 1,
        [loserId]: (cache.voteCounts[loserId] ?? 0) + 1,
      },
      totalVotes: cache.totalVotes + 1,
    };
    cache = next;
    listeners.forEach((fn) => fn(next));
  }

  fetch("/api/vote", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ winnerId, loserId }),
  }).catch(() => {
    // fire-and-forget; server is source of truth on next fetch
  });
}

export function useCrowd(): CrowdData {
  const [data, setData] = useState<CrowdData>(cache ?? EMPTY);
  useEffect(() => {
    listeners.add(setData);
    if (!cache) fetchCrowd();
    return () => {
      listeners.delete(setData);
    };
  }, []);
  return data;
}
