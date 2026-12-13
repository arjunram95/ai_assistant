import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { categories } from "./categories.js";
import { problems } from "./problems.js";

export const notes = pgTable("notes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  categorySlug: text("category_slug")
    .notNull()
    .references(() => categories.slug),
  problemId: integer("problem_id")
    .unique()
    .references(() => problems.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});
