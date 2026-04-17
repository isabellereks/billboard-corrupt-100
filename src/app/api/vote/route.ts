import type { NextRequest } from "next/server";
import { inArray, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { politiciansElo, votes } from "@/db/schema";
import { update as eloUpdate } from "@/lib/elo";
import { checkVoteLimit } from "@/lib/ratelimit";
import { getOrCreateSessionId, hashIp } from "@/lib/session";
import { POLITICIANS } from "@/data/politicians";

const VALID_IDS = new Set(POLITICIANS.map((p) => p.id));

export async function POST(request: NextRequest) {
  const sid = await getOrCreateSessionId();
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "0.0.0.0";
  const ipHashed = await hashIp(ip);

  const limit = await checkVoteLimit(`${sid}:${ipHashed}`);
  if (!limit.ok) {
    if (limit.reason === "misconfigured") {
      return Response.json({ error: "unavailable" }, { status: 503 });
    }
    return Response.json(
      { error: "rate_limited", reason: limit.reason },
      { status: 429 },
    );
  }

  let body: { winnerId?: unknown; loserId?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const winnerId = typeof body.winnerId === "string" ? body.winnerId : "";
  const loserId = typeof body.loserId === "string" ? body.loserId : "";

  if (
    !winnerId ||
    !loserId ||
    winnerId === loserId ||
    !VALID_IDS.has(winnerId) ||
    !VALID_IDS.has(loserId)
  ) {
    return Response.json({ error: "invalid_pair" }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(politiciansElo)
    .where(inArray(politiciansElo.id, [winnerId, loserId]));

  const winnerCurrent = rows.find((r) => r.id === winnerId)?.elo ?? 1500;
  const loserCurrent = rows.find((r) => r.id === loserId)?.elo ?? 1500;
  const { winner, loser } = eloUpdate(winnerCurrent, loserCurrent);

  await Promise.all([
    db
      .insert(politiciansElo)
      .values({ id: winnerId, elo: winner, voteCount: 1 })
      .onConflictDoUpdate({
        target: politiciansElo.id,
        set: {
          elo: winner,
          voteCount: sql`${politiciansElo.voteCount} + 1`,
          updatedAt: sql`now()`,
        },
      }),
    db
      .insert(politiciansElo)
      .values({ id: loserId, elo: loser, voteCount: 1 })
      .onConflictDoUpdate({
        target: politiciansElo.id,
        set: {
          elo: loser,
          voteCount: sql`${politiciansElo.voteCount} + 1`,
          updatedAt: sql`now()`,
        },
      }),
    db.insert(votes).values({
      winnerId,
      loserId,
      sessionId: sid,
      ipHash: ipHashed,
    }),
  ]);

  return Response.json({
    winner: { id: winnerId, elo: winner },
    loser: { id: loserId, elo: loser },
  });
}
