export type Attempt = {
  outcome: 'solved' | 'unsolved'
  assistance: string | null
  durationMinutes: number | null
  observations: string | null
  attemptedAt: string | null
}

export type Preview = {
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

export type Entry = { title: string; leetcodeId: number | null; category: string }

export type Detail = {
  problem: { difficulty: string; slug: string | null }
  note: { title: string; content: string }
  attempts: Attempt[]
}

export type Category = { slug: string; name: string; notebookSlug: string }

export type DraftRequest = { update: string; leetcodeId?: number }

export type SaveResult = { leetcodeId: number; attemptSaved: boolean }
