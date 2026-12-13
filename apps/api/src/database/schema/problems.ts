import { sql } from 'drizzle-orm'
import { check, integer, pgEnum, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

import { categories } from './categories.js'

export const problemDifficulty = pgEnum('problem_difficulty', ['easy', 'medium', 'hard'])

export const problems = pgTable(
  'problems',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    leetcodeId: integer('leetcode_id').notNull().unique(),
    categorySlug: text('category_slug')
      .notNull()
      .references(() => categories.slug),
    title: text('title').notNull(),
    slug: text('slug'),
    difficulty: problemDifficulty('difficulty').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [check('problems_positive_number', sql`${table.leetcodeId} > 0`)],
)
