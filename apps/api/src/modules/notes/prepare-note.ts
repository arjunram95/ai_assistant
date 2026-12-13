import { lookupProblem, type ProblemReference } from '../problems/find-problem.js'
import { draftNote, draftTopic } from './draft.js'
import { identify } from './identify.js'
import { findProblem } from './notes.queries.js'
import { generalNotebook, type Preview, type TopicPreview } from './notes.schema.js'
import { findTopic, listTopics, readTopic } from './topics.queries.js'

export class TopicError extends Error {}

type Request = { update: string; leetcodeId?: number; noteId?: number }

export async function prepareNote({ update, leetcodeId, noteId }: Request) {
  if (leetcodeId) return prepareProblem(update, { leetcodeId })
  if (noteId) return updateTopic(update, noteId)
  const target = await identify(update, await listTopics())

  if (target.notebook === 'leetcode') {
    const match = await lookupProblem(target.slug)

    return match ? prepareProblem(update, match) : null
  }

  const { notebook, title } = target

  if (target.noteId) return updateTopic(update, target.noteId, notebook)
  if (!title?.trim()) throw new TopicError('Please describe one topic at a time.')
  const existing = await findTopic(notebook, title.trim())

  if (existing) return prepareTopic(update, existing)

  return { notebookSlug: notebook, update, draft: await draftTopic(update, title.trim()) }
}

async function updateTopic(update: string, id: number, notebook?: string) {
  const note = await readTopic(id)

  if (!note || (notebook && notebook !== note.notebookSlug)) {
    throw new TopicError('Topic not found. Please reopen the note.')
  }

  return prepareTopic(update, note)
}

async function prepareTopic(
  update: string,
  note: { id: number; notebookSlug: string; title: string; content: string },
): Promise<TopicPreview> {
  return {
    notebookSlug: generalNotebook.parse(note.notebookSlug),
    noteId: note.id,
    previous: note.content,
    update,
    draft: await draftTopic(update, note.title, note.content),
  }
}

async function prepareProblem(update: string, match: ProblemReference): Promise<Preview> {
  const { leetcodeId, online } = match
  const { note, problem: stored } = (await findProblem(leetcodeId)) ?? {}
  const previous = note?.content
  const problem = online ?? stored
  const draft = await draftNote(leetcodeId, update, previous, problem?.title)

  return {
    update,
    leetcodeId,
    slug: online?.slug,
    previous,
    draft: applyMetadata(draft, note?.title, stored?.categorySlug, problem),
  }
}

function applyMetadata(
  draft: Preview['draft'],
  title?: string,
  category?: string,
  problem?: Pick<Preview['draft'], 'title' | 'difficulty'> | null,
) {
  return {
    ...draft,
    title: title ?? problem?.title ?? draft.title,
    difficulty: problem?.difficulty ?? draft.difficulty,
    category: category ?? draft.category,
  }
}
