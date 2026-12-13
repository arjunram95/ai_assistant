import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'

import app from '../src/app.js'
import { pool } from '../src/database/index.js'
import { createTemporaryTables } from './temporary-tables.js'

const attempt = {
  outcome: 'solved',
  assistance: null,
  durationMinutes: null,
  observations: null,
  attemptedAt: null,
}
const draft = {
  title: 'Reverse Linked List',
  category: 'linked_list',
  difficulty: 'easy',
  content: 'Iterative',
  attempt,
}
const preview = { leetcodeId: 206, update: 'Solved', draft }

function save(payload: object, key?: string) {
  return app.inject({
    method: 'POST',
    url: '/api/notes/save',
    payload,
    headers: key ? { 'Idempotency-Key': key } : {},
  })
}

test('one key records one attempt even when the Markdown is unchanged', async (t) => {
  t.after(() => app.close())
  await createTemporaryTables()
  assert.equal((await save(preview)).statusCode, 400)
  assert.equal((await save(preview, 'invalid')).statusCode, 400)
  assert.equal((await save(preview, randomUUID())).statusCode, 200)
  const key = randomUUID()
  const repeat = { ...preview, previous: draft.content }

  const result = await save(repeat, key)
  const retry = await save({ previous: draft.content, ...preview }, key)

  assert.equal(result.statusCode, 200)
  assert.equal(retry.statusCode, 200)
  assert.deepEqual(retry.json(), { leetcodeId: 206, attemptSaved: true })
  const changed = { ...repeat, draft: { ...draft, attempt: null } }

  assert.equal((await save(changed, key)).statusCode, 409)
  assert.equal((await save(repeat, randomUUID())).statusCode, 200)
  for (const table of ['study_entries', 'note_entries', 'attempts']) {
    assert.equal((await pool.query('SELECT * FROM ' + table)).rowCount, 3)
  }
})
