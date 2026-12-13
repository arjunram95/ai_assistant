import { createHash } from 'node:crypto'

import { eq } from 'drizzle-orm'

import { db } from '../../database/index.js'
import { noteEntries, studyEntries } from '../../database/schema/study-entries.js'
import { saveProblemNote, type Transaction } from './notes.queries.js'
import type { Preview, TopicPreview } from './notes.schema.js'
import { saveTopic } from './topics.queries.js'

export class SaveConflictError extends Error {}

async function replay(tx: Transaction, key: string, hash: string) {
  const [original] = await tx
    .select({ hash: studyEntries.requestHash, noteId: noteEntries.noteId })
    .from(studyEntries)
    .innerJoin(noteEntries, eq(noteEntries.studyEntryId, studyEntries.id))
    .where(eq(studyEntries.idempotencyKey, key))

  if (!original) throw new Error('Missing saved note link')
  if (original.hash !== hash) {
    throw new SaveConflictError(
      'This review was already saved with different details. Reopen the note.',
    )
  }

  return original.noteId
}

export async function saveNote(preview: Preview | TopicPreview, key: string) {
  // The API parses the preview in schema order before hashing it.
  const hash = createHash('sha256').update(JSON.stringify(preview)).digest('hex')

  const noteId = await db.transaction(async (tx) => {
    const [entry] = await tx
      .insert(studyEntries)
      .values({ content: preview.update, idempotencyKey: key, requestHash: hash })
      .onConflictDoNothing({ target: studyEntries.idempotencyKey })
      .returning({ id: studyEntries.id })

    if (!entry) return replay(tx, key, hash)

    const id =
      'notebookSlug' in preview ? await saveTopic(tx, preview) : await saveProblemNote(tx, preview)

    await tx.insert(noteEntries).values({ noteId: id, studyEntryId: entry.id })

    return id
  })

  if ('notebookSlug' in preview) return { noteId }

  return { leetcodeId: preview.leetcodeId, attemptSaved: Boolean(preview.draft.attempt) }
}
