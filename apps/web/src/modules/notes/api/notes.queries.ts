import { useQuery } from '@tanstack/react-query'

import {
  getCategories,
  getNotebooks,
  getProblemNote,
  getProblemNotes,
  getTopic,
  getTopics,
} from './notes.api'
import { categoryKeys, notebookKeys, noteKeys } from './notes.keys'

export const useCategories = () => useQuery({ queryKey: categoryKeys.all, queryFn: getCategories })

export const useProblemNotes = () => useQuery({ queryKey: noteKeys.list, queryFn: getProblemNotes })

export const useProblemNote = (leetcodeId: number) =>
  useQuery({
    queryKey: noteKeys.detail(leetcodeId),
    queryFn: () => getProblemNote(leetcodeId),
    enabled: Number.isInteger(leetcodeId) && leetcodeId > 0,
  })

export const useNotebooks = () => useQuery({ queryKey: notebookKeys.all, queryFn: getNotebooks })

export const useTopics = () => useQuery({ queryKey: noteKeys.topics, queryFn: getTopics })

export const useTopic = (id: number) =>
  useQuery({
    queryKey: noteKeys.topic(id),
    queryFn: () => getTopic(id),
    enabled: Number.isInteger(id) && id > 0,
  })
