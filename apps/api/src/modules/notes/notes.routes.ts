import type { FastifyPluginAsync } from 'fastify'

import {
  listCategories,
  listNotes,
  readProblemNote,
  saveProblemNote,
  StaleNoteError,
} from './notes.queries.js'
import { draftRequest, noteFilters, noteParams, previewSchema } from './notes.schema.js'
import { prepareNote } from './prepare-note.js'

const notesRoutes: FastifyPluginAsync = async (app) => {
  app.get('/categories', () => listCategories())

  app.get('/notes', async (request, reply) => {
    const query = noteFilters.safeParse(request.query)

    if (!query.success) return reply.code(400).send({ error: 'Invalid category' })

    return listNotes(query.data.category)
  })

  app.get('/notes/:leetcodeId', async (request, reply) => {
    const parsed = noteParams.safeParse(request.params)

    if (!parsed.success) return reply.code(400).send({ error: 'Invalid LeetCode number' })
    const entry = await readProblemNote(parsed.data.leetcodeId)

    return entry ?? reply.code(404).send({ error: 'Note not found' })
  })

  app.post('/notes/draft', async (request, reply) => {
    const parsed = draftRequest.safeParse(request.body)

    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: 'Provide an update and optionally a positive leetcodeId' })
    }
    if (!process.env.OPENAI_API_KEY?.trim()) {
      return reply.code(503).send({ error: 'OpenAI key missing' })
    }
    const { update, leetcodeId } = parsed.data

    try {
      const preview = await prepareNote(update, leetcodeId)

      return (
        preview ??
        reply.code(422).send({ error: 'Please supply the LeetCode number', needsLeetcodeId: true })
      )
    } catch {
      return reply.code(502).send({ error: 'Draft generation failed. Nothing was saved.' })
    }
  })

  app.post('/notes/save', async (request, reply) => {
    const parsed = previewSchema.safeParse(request.body)

    if (!parsed.success) return reply.code(400).send({ error: 'Invalid note preview' })
    const { leetcodeId, draft, previous, slug } = parsed.data

    try {
      await saveProblemNote(leetcodeId, draft, previous, slug)

      return { leetcodeId, attemptSaved: Boolean(draft.attempt) }
    } catch (error) {
      if (error instanceof StaleNoteError) return reply.code(409).send({ error: error.message })

      return reply.code(500).send({ error: 'Could not save the note.' })
    }
  })
}

export default notesRoutes
