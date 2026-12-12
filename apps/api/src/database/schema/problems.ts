import { integer, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const problemDifficulty = pgEnum("problem_difficulty", [
  "easy",
  "medium",
  "hard",
]);

export const problems = pgTable("problems", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  leetcodeId: integer("leetcode_id").unique(),
  title: text("title").notNull(),
  slug: text("slug"),
  difficulty: problemDifficulty("difficulty").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});
