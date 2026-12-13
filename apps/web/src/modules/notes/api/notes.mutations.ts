import { useMutation, useQueryClient } from '@tanstack/react-query'

import { generate, save } from './notes.api'
import { noteKeys } from './notes.keys'

export function useDraft() {
  return useMutation({ mutationFn: generate, retry: false })
}

export function useSaveNote() {
  const client = useQueryClient()

  return useMutation({
    mutationFn: save,
    retry: false,
    onSuccess: () => client.invalidateQueries({ queryKey: noteKeys.all }),
  })
}
