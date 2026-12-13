import { z } from 'zod'

import { categoryList } from '../../database/category-list.js'
import { attemptAssistance, attemptOutcome } from '../../database/schema/attempts.js'
import { problemDifficulty } from '../../database/schema/problems.js'
import { slug } from '../problems/leetcode.js'

const attemptDraft = z.object({
  outcome: z.enum(attemptOutcome.enumValues),
  assistance: z.enum(attemptAssistance.enumValues).nullable(),
  durationMinutes: z.int().nonnegative().max(2147483647).nullable(),
  observations: z.string().nullable(),
  attemptedAt: z.iso.datetime().nullable(),
})

export const noteDraft = z.object({
  title: z.string().trim().min(1),
  difficulty: z.enum(problemDifficulty.enumValues),
  category: z.enum(categoryList.map(({ slug }) => slug)),
  attempt: attemptDraft.nullable(),
  content: z.string().trim().min(1),
})

export type NoteDraft = z.infer<typeof noteDraft>

const positiveId = z.int().positive().max(2147483647)

const studyInput = z.string().regex(/\S/)

export const previewSchema = z.object({
  update: studyInput,
  leetcodeId: positiveId,
  slug: slug.optional(),
  previous: z.string().optional(),
  draft: noteDraft,
})

export type Preview = z.infer<typeof previewSchema>

export const draftRequest = z
  .object({
    update: studyInput,
    leetcodeId: positiveId.optional(),
    noteId: positiveId.optional(),
  })
  .refine((data) => !(data.noteId && data.leetcodeId))

export const noteFilters = z.object({ category: z.string().trim().min(1).optional() })

export const noteParams = z.object({
  leetcodeId: z.string().regex(/^\d+$/).transform(Number).pipe(positiveId),
})

export const generalNotebook = z.enum(['system_design', 'agentic_system_design', 'general'])

export const topicContent = z.object({ content: z.string().trim().min(1) })

export const topicPreview = z
  .strictObject({
    notebookSlug: generalNotebook,
    update: studyInput,
    noteId: positiveId.optional(),
    previous: z.string().optional(),
    draft: topicContent.extend({ title: z.string().trim().min(1) }).strict(),
  })
  .refine(({ noteId, previous }) => (noteId === undefined) === (previous === undefined))

export type TopicPreview = z.infer<typeof topicPreview>

export const saveRequest = z.union([topicPreview, previewSchema.strict()])

export const topicParams = z.object({
  noteId: z.string().regex(/^\d+$/).transform(Number).pipe(positiveId),
})
