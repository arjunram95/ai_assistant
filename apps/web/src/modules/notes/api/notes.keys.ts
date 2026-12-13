export const noteKeys = {
  all: ['notes'] as const,
  list: ['notes', 'list'] as const,
  detail: (id: number) => ['notes', 'detail', id] as const,
}

export const categoryKeys = { all: ['categories'] as const }
