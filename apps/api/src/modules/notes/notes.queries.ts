import { and, asc, eq } from 'drizzle-orm'

import { db } from '../../database/index.js'
import { attempts } from '../../database/schema/attempts.js'
import { categories } from '../../database/schema/categories.js'
import { notes } from '../../database/schema/notes.js'
import { problems } from '../../database/schema/problems.js'
import { noteEntries, studyEntries } from '../../database/schema/study-entries.js'
import type { Preview } from './notes.schema.js'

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
    .select({
      title: notes.title,
      category: problems.categorySlug,
      leetcodeId: problems.leetcodeId,
    })
    .from(notes)
    .innerJoin(problems, eq(problems.id, notes.problemId))
    .where(category ? eq(problems.categorySlug, category) : undefined)
    .orderBy(asc(problems.categorySlug), asc(notes.title))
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

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

async function saveMarkdown(tx: Transaction, problemId: number, preview: Preview) {
  const {
    previous,
    draft: { title, content },
  } = preview

  if (previous === undefined) {
    const [created] = await tx
      .insert(notes)
      .values({ problemId, title, notebookSlug: 'leetcode', content })
      .onConflictDoNothing()
      .returning({ id: notes.id })

    if (!created) {
      throw new StaleNoteError(
        'A note with this problem or title already exists. Check the match and retry.',
      )
    }

    return created.id
  }

  const [updated] = await tx
    .update(notes)
    .set({ content })
    .where(and(eq(notes.problemId, problemId), eq(notes.content, previous)))
    .returning({ id: notes.id })

  if (!updated) throw new StaleNoteError('The note changed since preview. Reopen it and retry.')

  return updated.id
}

async function ensureProblem(tx: Transaction, { leetcodeId, draft, slug }: Preview) {
  const { title, difficulty, category: categorySlug } = draft
  const [created] = await tx
    .insert(problems)
    .values({ leetcodeId, title, difficulty, slug, categorySlug })
    .onConflictDoNothing({ target: problems.leetcodeId })
    .returning({ id: problems.id })

  if (created) return created.id

  const [existing] = await tx
    .select({ id: problems.id })
    .from(problems)
    .where(eq(problems.leetcodeId, leetcodeId))

  return existing.id
}

export async function recordInput(tx: Transaction, noteId: number, update: string) {
  const [entry] = await tx
    .insert(studyEntries)
    .values({ content: update })
    .returning({ id: studyEntries.id })

  await tx.insert(noteEntries).values({ noteId, studyEntryId: entry.id })
}

export async function saveProblemNote(preview: Preview) {
  const { draft, update } = preview

  await db.transaction(async (tx) => {
    const problemId = await ensureProblem(tx, preview)
    const noteId = await saveMarkdown(tx, problemId, preview)

    await recordInput(tx, noteId, update)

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
