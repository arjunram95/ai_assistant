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

const problemNumber = z.int().positive().max(2147483647)

export const previewSchema = z.object({
  leetcodeId: problemNumber,
  slug: slug.optional(),
  previous: z.string().optional(),
  draft: noteDraft,
})

export type Preview = z.infer<typeof previewSchema>

export const draftRequest = z.object({
  update: z.string().trim().min(1),
  leetcodeId: problemNumber.optional(),
})

export const noteFilters = z.object({ category: z.string().trim().min(1).optional() })

export const noteParams = z.object({
  leetcodeId: z.string().regex(/^\d+$/).transform(Number).pipe(problemNumber),
})
