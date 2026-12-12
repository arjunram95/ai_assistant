import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { categoryList } from "../../database/category-list.js";
import { attemptAssistance, attemptOutcome } from "../../database/schema/attempts.js";
import { problemDifficulty } from "../../database/schema/problems.js";

export const studyUpdate = z.object({
  attempts: z.array(
    z.object({
      problem: z.object({
        leetcodeId: z.int().positive().nullable(),
        title: z.string().nullable(),
        difficulty: z.enum(problemDifficulty.enumValues).nullable(),
        category: z.enum(categoryList.map(({ slug }) => slug)).nullable(),
      }),
      outcome: z.enum(attemptOutcome.enumValues).nullable(),
      assistance: z.enum(attemptAssistance.enumValues).nullable(),
      durationMinutes: z.int().nonnegative().nullable(),
      observations: z.string().nullable(),
    }),
  ),
});

export const extractionFormat = zodTextFormat(studyUpdate, "study_update");

export const extractionInstructions = [
  "Extract only reported DSA attempts. Return an empty attempts array if none.",
  "Use null for unknown details. Infer problem metadata only when confident.",
  "Use none only for explicit independent work. An accepted result by itself says nothing about help.",
  "Assistance describes the attempted approach. Reviewing a different solution",
  "after solving belongs in observations, not a new attempt or help on the original.",
  "Preserve distinctions between what was tried, solved, or merely reviewed.",
].join(" ");
