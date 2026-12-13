import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

import { notes } from './notes.js'

export const studyEntries = pgTable(
  'study_entries',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    idempotencyKey: uuid('idempotency_key').unique(),
    requestHash: text('request_hash'),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [check('study_entries_nonblank', sql`${table.content} ~ '[^[:space:]]'`)],
)

export const noteEntries = pgTable(
  'note_entries',
  {
    noteId: integer('note_id')
      .notNull()
      .references(() => notes.id),
    studyEntryId: integer('study_entry_id')
      .notNull()
      .references(() => studyEntries.id),
  },
  (table) => [
    primaryKey({ columns: [table.noteId, table.studyEntryId] }),
    index('notes_by_study_entry').on(table.studyEntryId),
  ],
)
