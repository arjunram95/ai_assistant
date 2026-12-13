import { lookupProblem, type ProblemReference } from '../problems/find-problem.js'
import { draftNote } from './draft.js'
import { findProblem } from './notes.queries.js'
import type { Preview } from './notes.schema.js'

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
