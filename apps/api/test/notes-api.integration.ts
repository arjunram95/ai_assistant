import assert from 'node:assert/strict'
import { test } from 'node:test'

import app from '../src/app.js'
import { pool } from '../src/database/index.js'

async function createTemporaryTables() {
  pool.options.options = '-c search_path=pg_temp'
  await pool.query(`
    CREATE TEMP TABLE categories (LIKE public.categories INCLUDING ALL);
    INSERT INTO categories VALUES ('linked_list', 'Linked List', 'dsa');
    CREATE TEMP TABLE problems (LIKE public.problems INCLUDING ALL);
    CREATE TEMP TABLE notes (LIKE public.notes INCLUDING ALL);
    CREATE TEMP TABLE attempts (LIKE public.attempts INCLUDING ALL);
  `)
}

test('notes API previews, saves and reads a note with its attempts', async (t) => {
  t.after(() => app.close())
  await createTemporaryTables()

  process.env.OPENAI_API_KEY = 'test-only'
  const draft = {
    title: 'Reverse Linked List',
    category: 'linked_list',
    difficulty: 'easy',
    content: 'First',
    attempt: {
      outcome: 'solved',
      assistance: null,
      durationMinutes: 10,
      observations: null,
      attemptedAt: null,
    },
  }

  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    const result =
      JSON.parse(String(init.body)).text.format.name === 'problem_match' ? { slug: null } : draft

    return Response.json({
      object: 'response',
      status: 'completed',
      output: [
        { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(result) }] },
      ],
    })
  })
  const post = (path: string, payload: object) =>
    app.inject({ method: 'POST', url: '/api/notes/' + path, payload })
  const read = () => app.inject({ method: 'GET', url: '/api/notes/206' })

  assert.equal((await app.inject('/api/categories')).json()[0].slug, 'linked_list')
  assert.equal((await post('draft', { update: '' })).statusCode, 400)
  const ambiguous = await post('draft', { update: 'List problem' })

  assert.equal(ambiguous.statusCode, 422)
  assert.equal(ambiguous.json().needsLeetcodeId, true)
  assert.equal((await post('draft', { update: 'List problem', leetcodeId: -1 })).statusCode, 400)
  const preview = await post('draft', { update: 'Solved reverse linked list', leetcodeId: 206 })

  assert.equal(preview.statusCode, 200)
  assert.equal((await read()).statusCode, 404)
  assert.equal((await post('save', preview.json())).statusCode, 200)
  assert.equal((await post('save', preview.json())).statusCode, 409)
  const edited = {
    leetcodeId: 206,
    previous: 'First',
    draft: { ...draft, content: 'Updated', attempt: null },
  }

  assert.equal((await post('save', edited)).statusCode, 200)
  assert.equal((await post('save', edited)).statusCode, 409)
  const entry = (await read()).json()

  assert.equal(entry.note.content, 'Updated')
  assert.equal(entry.attempts.length, 1)
  assert.equal((await app.inject('/api/notes?category=linked_list')).json().length, 1)
})
