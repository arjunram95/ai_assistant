import type {
  Category,
  Detail,
  DraftRequest,
  Entry,
  Notebook,
  Preview,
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

export const getCategories = () => request<Category[]>('categories')

export const getNotes = () => request<Entry[]>('notes')

export const getNote = (id: number) => request<Detail>('notes/' + id)

export const generate = (body: DraftRequest) => request<Preview>('notes/draft', body)

export const save = (preview: Preview) => request<SaveResult>('notes/save', preview)

export const getNotebooks = () => request<Notebook[]>('notebooks')

export const getTopics = () => request<Topic[]>('topics')

export const getTopic = (id: number) => request<Topic & { content: string }>('topics/' + id)
