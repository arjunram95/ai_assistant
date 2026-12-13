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

type Entry = { title: string; leetcodeId: number | null; category: string }

type Detail = {
  problem: { difficulty: string; slug: string | null }
  note: { title: string; content: string }
  attempts: Attempt[]
}

export class RequestError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(
    '/api/' + path,
    body
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      : undefined,
  )
  const result = await response.json().catch(() => null)

  if (!response.ok || !result) {
    throw new RequestError(response.status, result?.error ?? 'Check that the local API is running.')
  }

  return result
}

export const getCategories = () =>
  request<{ slug: string; name: string; notebookSlug: string }[]>('categories')

export const getNotes = () => request<Entry[]>('notes')

export const getNote = (id: number) => request<Detail>('notes/' + id)

export const generate = (body: { update: string; leetcodeId?: number }) =>
  request<Preview>('notes/draft', body)

export const save = (preview: Preview) => request<{ leetcodeId: number }>('notes/save', preview)
