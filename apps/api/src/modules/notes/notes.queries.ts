import { and, asc, eq } from 'drizzle-orm'

import { db } from '../../database/index.js'
import { attempts } from '../../database/schema/attempts.js'
import { categories } from '../../database/schema/categories.js'
import { notes } from '../../database/schema/notes.js'
import { problems } from '../../database/schema/problems.js'
import type { NoteDraft } from './notes.schema.js'

export function listCategories() {
  return db.select().from(categories).orderBy(categories.name)
}

export async function findProblem(leetcodeId: number) {
  const [row] = await db
    .select({ problem: problems, note: notes })
    .from(problems)
    .leftJoin(notes, eq(notes.problemId, problems.id))
    .where(eq(problems.leetcodeId, leetcodeId))

  return row
}

export function listNotes(category?: string) {
  return db
    .select({ title: notes.title, category: notes.categorySlug, leetcodeId: problems.leetcodeId })
    .from(notes)
    .leftJoin(problems, eq(problems.id, notes.problemId))
    .where(category ? eq(notes.categorySlug, category) : undefined)
    .orderBy(asc(notes.categorySlug), asc(notes.title))
}

export async function readProblemNote(leetcodeId: number) {
  const entry = await findProblem(leetcodeId)

  if (!entry?.note) return null
  const history = await db
    .select()
    .from(attempts)
    .where(eq(attempts.problemId, entry.problem.id))
    .orderBy(asc(attempts.attemptedAt), asc(attempts.id))

  return { ...entry, attempts: history }
}

export class StaleNoteError extends Error {}

export async function saveProblemNote(
  leetcodeId: number,
  draft: NoteDraft,
  previous?: string,
  slug?: string,
) {
  const { title, difficulty, category: categorySlug, content } = draft

  await db.transaction(async (tx) => {
    const [problem] = await tx
      .select({ id: problems.id })
      .from(problems)
      .where(eq(problems.leetcodeId, leetcodeId))
    let problemId = problem?.id

    if (!problemId) {
      const [created] = await tx
        .insert(problems)
        .values({ leetcodeId, title, difficulty, slug })
        .returning({ id: problems.id })

      problemId = created.id
    }
    if (previous === undefined) {
      const created = await tx
        .insert(notes)
        .values({ problemId, title, categorySlug, content })
        .onConflictDoNothing({ target: notes.problemId })
        .returning({ id: notes.id })

      if (!created.length) throw new StaleNoteError('Note already exists. Reopen it and retry.')
    } else {
      const updated = await tx
        .update(notes)
        .set({ content })
        .where(and(eq(notes.problemId, problemId), eq(notes.content, previous)))
        .returning({ id: notes.id })

      if (!updated.length) {
        throw new StaleNoteError('The note changed since preview. Reopen it and retry.')
      }
    }

    if (draft.attempt) {
      const { attemptedAt, ...details } = draft.attempt

      await tx.insert(attempts).values({
        problemId,
        ...details,
        attemptedAt: attemptedAt ? new Date(attemptedAt) : undefined,
      })
    }
  })
}
