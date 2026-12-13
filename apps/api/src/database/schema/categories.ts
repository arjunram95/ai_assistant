import { pgTable, text } from "drizzle-orm/pg-core";
import { notebooks } from "./notebooks.js";

export const categories = pgTable("categories", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull().unique(),
  notebookSlug: text("notebook_slug")
    .notNull()
    .references(() => notebooks.slug),
});
