import { sql } from "drizzle-orm";
import { check, integer, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { problems } from "./problems.js";

export const attemptOutcome = pgEnum("attempt_outcome", ["solved", "unsolved"]);

export const attemptAssistance = pgEnum("attempt_assistance", [
  "none",
  "hint",
  "editorial",
  "solution",
]);

export const attempts = pgTable(
  "attempts",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    problemId: integer("problem_id")
      .notNull()
      .references(() => problems.id),
    attemptedAt: timestamp("attempted_at", { withTimezone: true }).defaultNow().notNull(),
    outcome: attemptOutcome("outcome").notNull(),
    assistance: attemptAssistance("assistance"),
    durationMinutes: integer("duration_minutes"),
    score: integer("score"),
    observations: text("observations"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check("attempts_score_range", sql`${table.score} between 0 and 100`),
    check("attempts_duration_nonnegative", sql`${table.durationMinutes} >= 0`),
  ],
);
