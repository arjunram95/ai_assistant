export type Attempt = {
  outcome: 'solved' | 'unsolved'
  assistance: string | null
  durationMinutes: number | null
  observations: string | null
  attemptedAt: string | null
}

export type ProblemPreview = {
  update: string
  leetcodeId: number
  previous?: string
  slug?: string
  draft: {
    title: string
    difficulty: string
    category: string
    content: string
    attempt: Attempt | null
  }
}

export type ProblemNoteSummary = { title: string; leetcodeId: number; category: string }

export type ProblemNoteDetail = {
  problem: { difficulty: string; slug: string | null }
  note: { title: string; content: string }
  attempts: Attempt[]
}

export type Category = { slug: string; name: string }

export type DraftRequest = { update: string; leetcodeId?: number; noteId?: number }

export type SaveResult = { leetcodeId: number; attemptSaved: boolean } | { noteId: number }

export type Notebook = { slug: string; name: string }

export type Topic = { id: number; title: string; notebookSlug: string }

export type TopicPreview = {
  update: string
  notebookSlug: string
  noteId?: number
  previous?: string
  draft: { title: string; content: string; attempt?: never }
}

export type Preview = ProblemPreview | TopicPreview
