import { useQuery } from '@tanstack/react-query'

import { getCategories, getNote, getNotebooks, getNotes, getTopic, getTopics } from './notes.api'
import { categoryKeys, notebookKeys, noteKeys } from './notes.keys'

export const useCategories = () => useQuery({ queryKey: categoryKeys.all, queryFn: getCategories })

export const useNotes = () => useQuery({ queryKey: noteKeys.list, queryFn: getNotes })

export const useNote = (id: number) =>
  useQuery({
    queryKey: noteKeys.detail(id),
    queryFn: () => getNote(id),
    enabled: Number.isInteger(id) && id > 0,
  })

export const useNotebooks = () => useQuery({ queryKey: notebookKeys.all, queryFn: getNotebooks })

export const useTopics = () => useQuery({ queryKey: noteKeys.topics, queryFn: getTopics })

export const useTopic = (id: number) =>
  useQuery({
    queryKey: noteKeys.topic(id),
    queryFn: () => getTopic(id),
    enabled: Number.isInteger(id) && id > 0,
  })
