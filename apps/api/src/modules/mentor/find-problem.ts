import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { lookupSlug, slug, type LeetCodeProblem } from "../problems/leetcode.js";

const problemMatch = z.object({ slug: slug.nullable() });

async function suggestSlug(input: string) {
  const client = new OpenAI({ timeout: 30000, maxRetries: 0 });
  const response = await client.responses.parse({
    model: process.env.AI_MODEL?.trim() || "gpt-6-luna",
    input,
    store: false,
    max_output_tokens: 1024,
    instructions: [
      "Identify the exact LeetCode URL slug for the described problem, e.g. reverse-linked-list.",
      "Return null for the slug if uncertain, ambiguous, or given multiple problems.",
    ].join(" "),
    text: { format: zodTextFormat(problemMatch, "problem_match") },
  });
  if (response.status !== "completed") return null;
  return response.output_parsed?.slug ?? null;
}

export type ProblemReference = { leetcodeId: number; online?: LeetCodeProblem };

export function parseId(text: string) {
  const id = Number(text);
  if (!/^\d+$/.test(text) || id < 1 || id > 2147483647) throw new Error("Invalid LeetCode number.");
  return id;
}

export async function lookupProblem(
  input: string,
  debug = false,
): Promise<ProblemReference | null> {
  const candidate = await suggestSlug(input).catch(() => {
    console.error("Could not identify the title automatically.");
    return null;
  });
  if (debug) console.error("[lookup]", { slug: candidate });
  if (candidate) {
    const online = await lookupSlug(candidate).catch(() => null);
    if (online) return { leetcodeId: online.leetcodeId, online };
  }

  return null;
}

export async function promptForNumber(ask: (prompt: string) => Promise<string>) {
  const answer = (await ask("No confirmed match. LeetCode number (Enter to skip)> ")).trim();
  if (!answer || answer === "/exit") return null;
  return { leetcodeId: parseId(answer) };
}

export async function identifyProblem(
  input: string,
  ask: (prompt: string) => Promise<string>,
  debug = false,
): Promise<ProblemReference | null> {
  return (await lookupProblem(input, debug)) ?? (await promptForNumber(ask));
}
