import { useQuery } from '@tanstack/react-query'

import { getCategories, getNote, getNotes } from './notes.api'
import { categoryKeys, noteKeys } from './notes.keys'

export const useCategories = () => useQuery({ queryKey: categoryKeys.all, queryFn: getCategories })

export const useNotes = () => useQuery({ queryKey: noteKeys.list, queryFn: getNotes })

export const useNote = (id: number) =>
  useQuery({
    queryKey: noteKeys.detail(id),
    queryFn: () => getNote(id),
    enabled: Number.isInteger(id) && id > 0,
  })
