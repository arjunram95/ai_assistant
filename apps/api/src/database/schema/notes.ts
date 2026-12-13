import { sql } from 'drizzle-orm'
import { check, integer, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'

import { notebooks } from './notebooks.js'
import { problems } from './problems.js'

export const notes = pgTable(
  'notes',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    title: text('title').notNull(),
    content: text('content').notNull(),
    notebookSlug: text('notebook_slug')
      .notNull()
      .references(() => notebooks.slug),
    problemId: integer('problem_id')
      .unique()
      .references(() => problems.id),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check(
      'notes_problem_matches_notebook',
      sql`(${table.notebookSlug} = 'leetcode') = (${table.problemId} IS NOT NULL)`,
    ),
    uniqueIndex('notes_unique_title').on(table.notebookSlug, sql`lower(${table.title})`),
  ],
)
