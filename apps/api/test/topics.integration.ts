import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test, type TestContext } from 'node:test'

import app from '../src/app.js'
import { pool } from '../src/database/index.js'
import { createTemporaryTables } from './temporary-tables.js'

const title = 'Consistent Hashing'
const notebook = 'system_design'
const post = (path: string, payload: object, key: string = randomUUID()) =>
  app.inject({
    method: 'POST',
    url: '/api/notes/' + path,
    payload,
    headers: { 'Idempotency-Key': key },
  })

function mockDrafts(t: TestContext) {
  process.env.OPENAI_API_KEY = 'test-only'
  const calls: string[] = []

  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body))
    const { topics, previous, update } = JSON.parse(body.input)
    const name = body.text.format.name

    calls.push(name)
    const result =
      name === 'study_destination'
        ? { notebook, title, noteId: topics[0]?.id ?? null, slug: null }
        : { content: [previous, update].filter(Boolean).join('\n') }

    return Response.json({
      object: 'response',
      status: 'completed',
      output: [
        { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(result) }] },
      ],
    })
  })

  return calls
}

test('approved updates reuse a topic and preserve original contributions', async (t) => {
  t.after(() => app.close())
  await createTemporaryTables()
  const calls = mockDrafts(t)
  const update = '  I studied consistent hashing.  '
  const preview = (await post('draft', { update })).json()

  assert.equal(preview.notebookSlug, notebook)
  assert.deepEqual((await app.inject('/api/topics')).json(), [])
  assert.equal((await post('save', { ...preview, notebookSlug: 'leetcode' })).statusCode, 400)
  preview.draft.content = 'My edit.'
  const key = randomUUID()
  const { noteId } = (await post('save', preview, key)).json()

  assert.ok(noteId)
  assert.equal((await post('save', preview)).statusCode, 409)
  const next = (await post('draft', { update: 'Virtual nodes.' })).json()

  assert.equal(next.noteId, noteId)
  assert.equal(next.previous, 'My edit.')
  assert.equal(next.draft.content, 'My edit.\nVirtual nodes.')
  assert.equal((await post('save', next)).statusCode, 200)
  assert.equal((await post('save', next)).statusCode, 409)
  const direct = (await post('draft', { noteId, update: 'Another observation.' })).json()

  assert.deepEqual((await post('save', preview, key)).json(), { noteId })
  assert.equal(direct.previous, next.draft.content)
  assert.deepEqual(calls, [
    'study_destination',
    'topic_note',
    'study_destination',
    'topic_note',
    'topic_note',
  ])
  assert.equal((await app.inject('/api/topics/' + noteId)).json().content, next.draft.content)
  assert.equal((await app.inject('/api/topics')).json().length, 1)
  assert.deepEqual((await app.inject('/api/notes')).json(), [])
  assert.equal((await pool.query('SELECT * FROM attempts')).rowCount, 0)
  const entries = await pool.query(
    'SELECT content FROM study_entries JOIN note_entries ON study_entries.id = study_entry_id WHERE note_id=$1 ORDER BY study_entry_id',
    [noteId],
  )

  assert.deepEqual(entries.rows, [{ content: update }, { content: 'Virtual nodes.' }])
})
