import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { categories } from "../../database/schema/categories.js";
import { listNotes, readProblemNote, saveProblemNote, StaleNoteError } from "./notes.queries.js";
import { prepareNote, previewSchema, problemNumber } from "./prepare-note.js";

const draftRequest = z.object({
  update: z.string().trim().min(1),
  leetcodeId: problemNumber.optional(),
});
const filters = z.object({ category: z.string().trim().min(1).optional() });
const params = z.object({
  leetcodeId: z.string().regex(/^\d+$/).transform(Number).pipe(problemNumber),
});

const notesRoutes: FastifyPluginAsync = async (app) => {
  app.get("/categories", () => app.db.select().from(categories).orderBy(categories.name));

  app.get("/notes", async (request, reply) => {
    const query = filters.safeParse(request.query);
    if (!query.success) return reply.code(400).send({ error: "Invalid category" });
    return listNotes(query.data.category);
  });

  app.get("/notes/:leetcodeId", async (request, reply) => {
    const parsed = params.safeParse(request.params);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid LeetCode number" });
    const entry = await readProblemNote(parsed.data.leetcodeId);
    return entry ?? reply.code(404).send({ error: "Note not found" });
  });

  app.post("/notes/draft", async (request, reply) => {
    const parsed = draftRequest.safeParse(request.body);
    if (!parsed.success)
      return reply
        .code(400)
        .send({ error: "Provide an update and optionally a positive leetcodeId" });
    if (!process.env.OPENAI_API_KEY?.trim())
      return reply.code(503).send({ error: "OpenAI key missing" });
    const { update, leetcodeId } = parsed.data;
    try {
      const preview = await prepareNote(update, leetcodeId);
      return (
        preview ??
        reply.code(422).send({ error: "Please supply the LeetCode number", needsLeetcodeId: true })
      );
    } catch {
      return reply.code(502).send({ error: "Draft generation failed. Nothing was saved." });
    }
  });

  app.post("/notes/save", async (request, reply) => {
    const parsed = previewSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid note preview" });
    const { leetcodeId, draft, previous, slug } = parsed.data;
    try {
      await saveProblemNote(leetcodeId, draft, previous, slug);
      return { leetcodeId, attemptSaved: Boolean(draft.attempt) };
    } catch (error) {
      if (error instanceof StaleNoteError) return reply.code(409).send({ error: error.message });
      return reply.code(500).send({ error: "Could not save the note." });
    }
  });
};
export default notesRoutes;
