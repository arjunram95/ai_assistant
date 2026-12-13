import assert from "node:assert/strict";
import { test } from "node:test";
import { pool } from "../src/database/index.js";
import { categoryHistory, saveProblemNote } from "../src/modules/notes/notes.queries.js";
import type { NoteDraft } from "../src/modules/notes/draft.js";

test("category history keeps earlier attempts and rolls back failed updates", async (t) => {
  t.after(() => pool.end());
  // Restrict this test process to temporary tables, even if the pool reconnects.
  pool.options.options = "-c search_path=pg_temp";
  await pool.query(`
    CREATE TEMP TABLE problems (LIKE public.problems INCLUDING ALL);
    CREATE TEMP TABLE notes (LIKE public.notes INCLUDING ALL);
    CREATE TEMP TABLE attempts (LIKE public.attempts INCLUDING ALL);
  `);
  const draft: NoteDraft = {
    title: "Reverse Linked List",
    difficulty: "easy",
    category: "linked_list",
    content: "First",
    attempt: {
      outcome: "unsolved",
      assistance: null,
      durationMinutes: 15,
      observations: "Lost next pointer",
      attemptedAt: "2026-12-01T10:00:00Z",
    },
  };
  await saveProblemNote(206, draft);
  await saveProblemNote(206, { ...draft, content: "Edit", attempt: null }, "First");
  const solved = {
    outcome: "solved" as const,
    assistance: "none" as const,
    durationMinutes: 10,
    observations: null,
    attemptedAt: null,
  };
  await saveProblemNote(206, { ...draft, content: "Revisit", attempt: solved }, "Edit");
  await saveProblemNote(1, { ...draft, title: "Two Sum", category: "hash_maps" });
  await assert.rejects(
    saveProblemNote(206, { ...draft, attempt: { ...solved, durationMinutes: -1 } }, "Revisit"),
  );
  const rows = await categoryHistory("linked_list");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].note.content, "Revisit");
  assert.deepEqual(
    rows[0].attempts.map((a) => a.outcome),
    ["unsolved", "solved"],
  );
  assert.equal(rows[0].attempts[0].assistance, null);
  assert.equal(rows[0].attempts[0].observations, "Lost next pointer");
  assert.equal(rows[0].attempts[1].score, null);
});
