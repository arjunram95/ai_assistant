import { type LeetCodeProblem, lookupSlug, slug } from './leetcode.js'

export type ProblemReference = { leetcodeId: number; online?: LeetCodeProblem }

export async function lookupProblem(candidate: string | null): Promise<ProblemReference | null> {
  const parsed = slug.safeParse(candidate)

  if (!parsed.success) return null

  const online = await lookupSlug(parsed.data).catch(() => null)

  return online ? { leetcodeId: online.leetcodeId, online } : null
}
