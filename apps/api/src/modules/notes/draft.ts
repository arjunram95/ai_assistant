import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { categoryList } from "../../database/category-list.js";
import { attemptAssistance, attemptOutcome } from "../../database/schema/attempts.js";
import { problemDifficulty } from "../../database/schema/problems.js";

const attemptDraft = z.object({
  outcome: z.enum(attemptOutcome.enumValues),
  assistance: z.enum(attemptAssistance.enumValues).nullable(),
  durationMinutes: z.int().nonnegative().max(2147483647).nullable(),
  observations: z.string().nullable(),
  attemptedAt: z.iso.datetime().nullable(),
});

export const noteDraft = z.object({
  title: z.string().trim().min(1),
  difficulty: z.enum(problemDifficulty.enumValues),
  category: z.enum(categoryList.map(({ slug }) => slug)),
  attempt: attemptDraft.nullable(),
  content: z.string().trim().min(1),
});

export type NoteDraft = z.infer<typeof noteDraft>;

export async function draftNote(
  leetcodeId: number,
  update: string,
  previous?: string,
  title?: string,
) {
  const client = new OpenAI({ timeout: 30000, maxRetries: 0 });
  const response = await client.responses.create({
    model: process.env.AI_MODEL?.trim() || "gpt-6-luna",
    store: false,
    max_output_tokens: 2048,
    input: JSON.stringify({
      leetcodeId,
      title,
      update,
      previous,
      now: new Date().toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }),
    instructions: [
      "Edit one LeetCode revision note. Return the problem title, difficulty, category and full Markdown body.",
      "Extract at most one new attempt solely from update. Never extract attempts from previous or your advice.",
      "Use null for attempt on note edits, review alone, plans, or unclear outcomes. Multiple approaches in one session count once.",
      "Use null for unknown details. Use assistance none only for explicit independent work. Reviewing another approach afterwards does not count as help.",
      "Keep attempt observations specific to what the learner reported about this session.",
      "Use null for attemptedAt unless the update dates the session. Convert dated attempts to UTC ISO 8601 using now and timeZone. For a date alone use local noon.",
      "Preserve earlier personal insights, mistakes and open questions unless corrected. Avoid repetition.",
      "Keep the learner's reported experiences separate from your technical advice. Never invent progress.",
      "Distinguish attempts from just reading an approach. Missing evidence is not failure.",
      "Add a short, friendly mentor section with a useful trade-off or interview follow-up when relevant.",
      "Challenge faulty reasoning tactfully. Don't grade or claim an interviewer requires a particular solution.",
    ].join(" "),
    text: { format: zodTextFormat(noteDraft, "leetcode_note") },
  });
  if (response.status !== "completed" || !response.output_text) {
    throw new Error("Incomplete draft. Nothing saved.");
  }
  return noteDraft.parse(JSON.parse(response.output_text));
}
