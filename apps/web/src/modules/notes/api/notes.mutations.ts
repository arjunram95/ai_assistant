import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { generate, save } from './notes.api'
import { noteKeys } from './notes.keys'
import type { Preview } from './notes.types'

export function useDraft() {
  return useMutation({ mutationFn: generate, retry: false })
}

export function useSaveNote() {
  const [key] = useState(() => crypto.randomUUID())
  const client = useQueryClient()

  return useMutation({
    mutationFn: (preview: Preview) => save(preview, key),
    retry: false,
    onSuccess: () => client.invalidateQueries({ queryKey: noteKeys.all }),
  })
}
