import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'

import { pool } from '../src/database/index.js'
import { listNotes, readProblemNote } from '../src/modules/notes/notes.queries.js'
import type { NoteDraft, Preview } from '../src/modules/notes/notes.schema.js'
import { saveNote } from '../src/modules/notes/save-note.js'
import { createTemporaryTables } from './temporary-tables.js'

const saveProblemNote = (preview: Preview) => saveNote(preview, randomUUID())

const draft: NoteDraft = {
  title: 'Reverse Linked List',
  difficulty: 'easy',
  category: 'linked_list',
  content: 'First',
  attempt: {
    outcome: 'unsolved',
    assistance: null,
    durationMinutes: 15,
    observations: 'Lost next pointer',
    attemptedAt: '2026-12-01T10:00:00Z',
  },
}

test('problem history keeps earlier attempts and rolls back failed updates', async (t) => {
  t.after(() => pool.end())
  await createTemporaryTables()
  const first = { leetcodeId: 206, draft, update: '  My original input.\n' }

  await saveProblemNote(first)
  await saveProblemNote({
    ...first,
    update: 'Edit note',
    draft: { ...draft, content: 'Edit', attempt: null },
    previous: 'First',
  })
  const solved = {
    outcome: 'solved' as const,
    assistance: 'none' as const,
    durationMinutes: 10,
    observations: null,
    attemptedAt: '2026-12-02T10:00:00Z',
  }

  await saveProblemNote({
    ...first,
    update: 'Solved again',
    draft: { ...draft, content: 'Revisit', attempt: solved },
    previous: 'Edit',
  })
  await saveProblemNote({
    leetcodeId: 1,
    update: 'Two Sum',
    draft: { ...draft, title: 'Two Sum', category: 'hash_maps' },
  })
  await assert.rejects(
    saveProblemNote({
      ...first,
      draft: { ...draft, attempt: { ...solved, durationMinutes: -1 } },
      previous: 'Revisit',
    }),
  )
  const rows = await listNotes('linked_list')
  const entry = await readProblemNote(206)

  assert.deepEqual(
    rows.map((row) => row.leetcodeId),
    [206],
  )
  assert.ok(entry?.note)
  assert.equal(entry.note.content, 'Revisit')
  assert.deepEqual(
    entry.attempts.map((a) => a.outcome),
    ['unsolved', 'solved'],
  )
  assert.equal(entry.attempts[0].assistance, null)
  assert.equal(entry.attempts[0].observations, 'Lost next pointer')
  assert.equal(entry.attempts[1].score, null)
  await checkHistory(entry.note.id, first.update)
})

async function checkHistory(noteId: number, original: string) {
  const history = await pool.query(
    `
    SELECT content FROM study_entries JOIN note_entries ON study_entries.id = study_entry_id
    WHERE note_id = $1 ORDER BY study_entry_id
  `,
    [noteId],
  )

  assert.deepEqual(
    history.rows.map((row) => row.content),
    [original, 'Edit note', 'Solved again'],
  )
  assert.equal((await pool.query('SELECT id FROM study_entries')).rowCount, 4)
}
