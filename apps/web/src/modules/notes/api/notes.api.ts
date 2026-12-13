import type {
  Category,
  DraftRequest,
  Notebook,
  Preview,
  ProblemNoteDetail,
  ProblemNoteSummary,
  SaveResult,
  Topic,
} from './notes.types'

export class RequestError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(
  path: string,
  body?: object,
  headers?: Record<string, string>,
): Promise<T> {
  const response = await fetch(
    '/api/' + path,
    body
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...headers },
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

export const getCategories = () => request<Category[]>('categories')

export const getProblemNotes = () => request<ProblemNoteSummary[]>('notes')

export const getProblemNote = (leetcodeId: number) =>
  request<ProblemNoteDetail>('notes/' + leetcodeId)

export const generate = (body: DraftRequest) => request<Preview>('notes/draft', body)

export const save = (preview: Preview, key: string) =>
  request<SaveResult>('notes/save', preview, { 'Idempotency-Key': key })

export const getNotebooks = () => request<Notebook[]>('notebooks')

export const getTopics = () => request<Topic[]>('topics')

export const getTopic = (id: number) => request<Topic & { content: string }>('topics/' + id)
