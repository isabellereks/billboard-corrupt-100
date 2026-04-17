import {
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const politiciansElo = pgTable("politicians_elo", {
  id: text("id").primaryKey(),
  elo: doublePrecision("elo").notNull().default(1500),
  voteCount: integer("vote_count").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const votes = pgTable("votes", {
  id: serial("id").primaryKey(),
  winnerId: text("winner_id").notNull(),
  loserId: text("loser_id").notNull(),
  sessionId: text("session_id").notNull(),
  ipHash: text("ip_hash"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type PoliticianElo = typeof politiciansElo.$inferSelect;
export type Vote = typeof votes.$inferSelect;
