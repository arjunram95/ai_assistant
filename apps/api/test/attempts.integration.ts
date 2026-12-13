import assert from 'node:assert/strict'
import { test } from 'node:test'

import { pool } from '../src/database/index.js'
import { listNotes, readProblemNote, saveProblemNote } from '../src/modules/notes/notes.queries.js'
import type { NoteDraft } from '../src/modules/notes/notes.schema.js'

test('problem history keeps earlier attempts and rolls back failed updates', async (t) => {
  t.after(() => pool.end())
  // Restrict this test process to temporary tables, even if the pool reconnects.
  pool.options.options = '-c search_path=pg_temp'
  await pool.query(`
    CREATE TEMP TABLE problems (LIKE public.problems INCLUDING ALL);
    CREATE TEMP TABLE notes (LIKE public.notes INCLUDING ALL);
    CREATE TEMP TABLE attempts (LIKE public.attempts INCLUDING ALL);
  `)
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

  await saveProblemNote(206, draft)
  await saveProblemNote(206, { ...draft, content: 'Edit', attempt: null }, 'First')
  const solved = {
    outcome: 'solved' as const,
    assistance: 'none' as const,
    durationMinutes: 10,
    observations: null,
    attemptedAt: '2026-12-02T10:00:00Z',
  }

  await saveProblemNote(206, { ...draft, content: 'Revisit', attempt: solved }, 'Edit')
  await saveProblemNote(1, { ...draft, title: 'Two Sum', category: 'hash_maps' })
  await assert.rejects(
    saveProblemNote(206, { ...draft, attempt: { ...solved, durationMinutes: -1 } }, 'Revisit'),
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
})
