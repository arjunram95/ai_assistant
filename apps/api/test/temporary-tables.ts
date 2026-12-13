import { pool } from '../src/database/index.js'

export async function createTemporaryTables() {
  pool.options.options = '-c search_path=pg_temp'
  await pool.query(`
    CREATE TEMP TABLE notebooks (LIKE public.notebooks INCLUDING ALL);
    INSERT INTO notebooks SELECT * FROM public.notebooks;
    CREATE TEMP TABLE categories (LIKE public.categories INCLUDING ALL);
    INSERT INTO categories VALUES ('linked_list', 'Linked List');
    CREATE TEMP TABLE study_entries (LIKE public.study_entries INCLUDING ALL);
    CREATE TEMP TABLE note_entries (LIKE public.note_entries INCLUDING ALL);
    CREATE TEMP TABLE problems (LIKE public.problems INCLUDING ALL);
    CREATE TEMP TABLE notes (LIKE public.notes INCLUDING ALL);
    CREATE TEMP TABLE attempts (LIKE public.attempts INCLUDING ALL);
  `)
}
