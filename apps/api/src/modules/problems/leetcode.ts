import { z } from "zod";

export const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const question = z.object({
  questionFrontendId: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.int().max(2147483647)),
  title: z.string().min(1),
  titleSlug: slug,
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
});

export type LeetCodeProblem = {
  leetcodeId: number;
  title: string;
  slug: string;
  difficulty: "easy" | "medium" | "hard";
};

export async function lookupSlug(titleSlug: string): Promise<LeetCodeProblem | null> {
  const response = await fetch("https://leetcode.com/graphql/", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      "Content-Type": "application/json",
      Referer: `https://leetcode.com/problems/${slug.parse(titleSlug)}/`,
    },
    body: JSON.stringify({
      query:
        "query($slug:String!){question(titleSlug:$slug){questionFrontendId title titleSlug difficulty}}",
      variables: { slug: titleSlug },
    }),
  });
  if (!response.ok) throw new Error(`LeetCode HTTP ${response.status}`);
  const body = await response.json();
  const match = question.safeParse(body?.data?.question);
  if (!match.success || match.data.titleSlug !== titleSlug) return null;

  const { questionFrontendId, title, difficulty } = match.data;
  const levels = { Easy: "easy", Medium: "medium", Hard: "hard" } as const;
  return { leetcodeId: questionFrontendId, title, slug: titleSlug, difficulty: levels[difficulty] };
}
