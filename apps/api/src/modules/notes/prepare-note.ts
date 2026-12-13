import { z } from 'zod'

import { lookupProblem, type ProblemReference } from '../mentor/find-problem.js'
import { slug } from '../problems/leetcode.js'
import { draftNote, noteDraft } from './draft.js'
import { findProblem } from './notes.queries.js'

export const problemNumber = z.int().positive().max(2147483647)

export const previewSchema = z.object({
  leetcodeId: problemNumber,
  slug: slug.optional(),
  previous: z.string().optional(),
  draft: noteDraft,
})

export type Preview = z.infer<typeof previewSchema>

export async function prepareNote(update: string, id?: number): Promise<Preview | null> {
  const match: ProblemReference | null = id ? { leetcodeId: id } : await lookupProblem(update)

  if (!match) return null

  const { leetcodeId, online } = match
  const { note, problem: stored } = (await findProblem(leetcodeId)) ?? {}
  const previous = note?.content
  const problem = online ?? stored
  const draft = await draftNote(leetcodeId, update, previous, problem?.title)

  return {
    leetcodeId,
    slug: online?.slug,
    previous,
    draft: applyMetadata(draft, note, problem),
  }
}

function applyMetadata(
  draft: Preview['draft'],
  note?: { title: string; categorySlug: string } | null,
  problem?: Pick<Preview['draft'], 'title' | 'difficulty'> | null,
) {
  return {
    ...draft,
    title: note?.title ?? problem?.title ?? draft.title,
    difficulty: problem?.difficulty ?? draft.difficulty,
    category: note?.categorySlug ?? draft.category,
  }
}
