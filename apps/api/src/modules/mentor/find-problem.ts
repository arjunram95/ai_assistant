import OpenAI from 'openai'
import { zodTextFormat } from 'openai/helpers/zod'
import { z } from 'zod'

import { type LeetCodeProblem, lookupSlug, slug } from '../problems/leetcode.js'

const problemMatch = z.object({ slug: slug.nullable() })

async function suggestSlug(input: string) {
  const client = new OpenAI({ timeout: 30000, maxRetries: 0 })
  const response = await client.responses.parse({
    model: process.env.AI_MODEL?.trim() || 'gpt-6-luna',
    input,
    store: false,
    max_output_tokens: 1024,
    instructions: [
      'Identify the exact LeetCode URL slug for the described problem, e.g. reverse-linked-list.',
      'Return null for the slug if uncertain, ambiguous, or given multiple problems.',
    ].join(' '),
    text: { format: zodTextFormat(problemMatch, 'problem_match') },
  })

  if (response.status !== 'completed') return null

  return response.output_parsed?.slug ?? null
}

export type ProblemReference = { leetcodeId: number; online?: LeetCodeProblem }

export async function lookupProblem(input: string): Promise<ProblemReference | null> {
  const candidate = await suggestSlug(input).catch(() => null)

  if (!candidate) return null

  const online = await lookupSlug(candidate).catch(() => null)

  return online ? { leetcodeId: online.leetcodeId, online } : null
}
