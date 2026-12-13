import { and, eq, isNull, sql } from 'drizzle-orm'

import { db } from '../../database/index.js'
import { notebooks } from '../../database/schema/notebooks.js'
import { notes } from '../../database/schema/notes.js'
import { recordInput, StaleNoteError } from './notes.queries.js'
import type { TopicPreview } from './notes.schema.js'

export function listNotebooks() {
  return db.select().from(notebooks).orderBy(notebooks.name)
}

export function listTopics() {
  return db
    .select({ id: notes.id, title: notes.title, notebookSlug: notes.notebookSlug })
    .from(notes)
    .where(isNull(notes.problemId))
    .orderBy(notes.title)
}

export async function readTopic(id: number) {
  const [note] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.id, id), isNull(notes.problemId)))

  return note
}

export async function findTopic(notebook: string, title: string) {
  const [note] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.notebookSlug, notebook), sql`lower(${notes.title}) = lower(${title})`))

  return note
}

export async function saveTopic({ notebookSlug, noteId, draft, previous, update }: TopicPreview) {
  return db.transaction(async (tx) => {
    const saved =
      previous === undefined || noteId === undefined
        ? await tx
            .insert(notes)
            .values({ notebookSlug, ...draft })
            .onConflictDoNothing()
            .returning({ id: notes.id })
        : await tx
            .update(notes)
            .set({ content: draft.content })
            .where(
              and(
                eq(notes.id, noteId),
                eq(notes.notebookSlug, notebookSlug),
                eq(notes.title, draft.title),
                eq(notes.content, previous),
              ),
            )
            .returning({ id: notes.id })

    if (!saved.length) {
      throw new StaleNoteError('This topic already exists or changed. Reopen it and retry.')
    }
    await recordInput(tx, saved[0].id, update)

    return saved[0].id
  })
}
