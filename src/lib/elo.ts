// Standard Elo with K=32.

const K = 32;

export function expected(ra: number, rb: number): number {
  return 1 / (1 + Math.pow(10, (rb - ra) / 400));
}

export function update(
  winnerElo: number,
  loserElo: number,
): { winner: number; loser: number } {
  const eW = expected(winnerElo, loserElo);
  const eL = 1 - eW;
  return {
    winner: winnerElo + K * (1 - eW),
    loser: loserElo + K * (0 - eL),
  };
}

// Smart pairing: prefer pairs that are closest in Elo and not yet compared by
// the current session. Returns indices into the pool.
export function pickNextPair(
  pool: { id: string; elo: number }[],
  seen: Set<string>, // pair keys "a|b" (sorted)
): [number, number] | null {
  if (pool.length < 2) return null;
  const sorted = [...pool]
    .map((p, i) => ({ ...p, i }))
    .sort((a, b) => a.elo - b.elo);

  let best: [number, number] | null = null;
  let bestGap = Infinity;
  for (let i = 0; i < sorted.length - 1; i++) {
    for (let j = i + 1; j < Math.min(i + 5, sorted.length); j++) {
      const a = sorted[i];
      const b = sorted[j];
      const key = pairKey(a.id, b.id);
      if (seen.has(key)) continue;
      const gap = Math.abs(a.elo - b.elo);
      if (gap < bestGap) {
        bestGap = gap;
        best = [a.i, b.i];
      }
    }
  }
  if (best) return best;
  // fallback: any unseen random pair
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      if (!seen.has(pairKey(pool[i].id, pool[j].id))) return [i, j];
    }
  }
  return null;
}

export function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}
