export const noteKeys = {
  all: ['notes'] as const,
  topics: ['notes', 'topics'] as const,
  topic: (id: number) => ['notes', 'topics', id] as const,
  list: ['notes', 'list'] as const,
  detail: (id: number) => ['notes', 'detail', id] as const,
}

export const categoryKeys = { all: ['categories'] as const }

export const notebookKeys = { all: ['notebooks'] as const }
