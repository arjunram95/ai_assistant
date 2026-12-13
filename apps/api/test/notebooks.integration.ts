import assert from 'node:assert/strict'
import { test } from 'node:test'

import { pool } from '../src/database/index.js'
import { createTemporaryTables } from './temporary-tables.js'

test('one study entry can contribute to multiple notes', async (t) => {
  await createTemporaryTables()
  // Expected constraint errors must not discard the session holding our temp tables.
  const client = await pool.connect()

  t.after(async () => {
    client.release()
    await pool.end()
  })
  await client.query(`
    INSERT INTO notes (title, content, notebook_slug)
      VALUES ('Recursion', 'State propagation', 'general'),
             ('Caching', 'Cache keys', 'system_design');
    INSERT INTO study_entries (content) VALUES ('I studied recursion and caching.');
    INSERT INTO note_entries SELECT notes.id, study_entries.id FROM notes CROSS JOIN study_entries;
  `)

  assert.equal((await client.query('SELECT * FROM note_entries')).rowCount, 2)
  await assert.rejects(client.query('INSERT INTO note_entries SELECT * FROM note_entries'), {
    code: '23505',
  })
  await assert.rejects(
    client.query("UPDATE notes SET notebook_slug='leetcode' WHERE title='Recursion'"),
    { code: '23514' },
  )
  await assert.rejects(client.query("UPDATE notes SET problem_id=1 WHERE title='Caching'"), {
    code: '23514',
  })

  await t.test(
    'titles are case-insensitive within a notebook and reusable across notebooks',
    async () => {
      const insert = (slug: string) =>
        client.query(
          "INSERT INTO notes (title, content, notebook_slug) VALUES ('recursion', 'Example', $1)",
          [slug],
        )

      await assert.rejects(insert('general'), { code: '23505' })
      assert.equal((await insert('system_design')).rowCount, 1)
    },
  )
})
