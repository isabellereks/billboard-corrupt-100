import { db } from "@/db/client";
import { politiciansElo } from "@/db/schema";

export const revalidate = 60;

export async function GET() {
  const rows = await db
    .select({
      id: politiciansElo.id,
      elo: politiciansElo.elo,
      voteCount: politiciansElo.voteCount,
    })
    .from(politiciansElo);

  const totalVotes = rows.reduce((sum, r) => sum + r.voteCount, 0) / 2;

  return Response.json({
    elos: Object.fromEntries(rows.map((r) => [r.id, r.elo])),
    voteCounts: Object.fromEntries(rows.map((r) => [r.id, r.voteCount])),
    totalVotes,
  });
}
