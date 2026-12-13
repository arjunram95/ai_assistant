import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'

import { listCategories, listNotes, readProblemNote, StaleNoteError } from './notes.queries.js'
import { draftRequest, noteFilters, noteParams, saveRequest, topicParams } from './notes.schema.js'
import { prepareNote, TopicError } from './prepare-note.js'
import { SaveConflictError, saveNote } from './save-note.js'
import { listNotebooks, listTopics, readTopic } from './topics.queries.js'

const notesRoutes: FastifyPluginAsync = async (app) => {
  app.get('/notebooks', () => listNotebooks())
  app.get('/topics', () => listTopics())
  app.get('/topics/:noteId', async (request, reply) => {
    const parsed = topicParams.safeParse(request.params)

    if (!parsed.success) return reply.code(400).send({ error: 'Invalid note ID' })
    const note = await readTopic(parsed.data.noteId)

    return note ?? reply.code(404).send({ error: 'Topic not found' })
  })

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
        .send({ error: 'Provide an update and at most one valid note or LeetCode number' })
    }
    if (!process.env.OPENAI_API_KEY?.trim()) {
      return reply.code(503).send({ error: 'OpenAI key missing' })
    }

    try {
      const preview = await prepareNote(parsed.data)

      return (
        preview ??
        reply.code(422).send({ error: 'Please supply the LeetCode number', needsLeetcodeId: true })
      )
    } catch (error) {
      if (error instanceof TopicError) return reply.code(400).send({ error: error.message })

      return reply.code(502).send({ error: 'Draft generation failed. Nothing was saved.' })
    }
  })

  app.post('/notes/save', async (request, reply) => {
    const key = z.uuid().safeParse(request.headers['idempotency-key'])

    if (!key.success) return reply.code(400).send({ error: 'Provide a UUID in Idempotency-Key' })
    const parsed = saveRequest.safeParse(request.body)

    if (!parsed.success) return reply.code(400).send({ error: 'Invalid note preview' })

    try {
      return await saveNote(parsed.data, key.data)
    } catch (error) {
      if (error instanceof StaleNoteError || error instanceof SaveConflictError) {
        return reply.code(409).send({ error: error.message })
      }

      return reply.code(500).send({ error: 'Could not save the note.' })
    }
  })
}

export default notesRoutes
