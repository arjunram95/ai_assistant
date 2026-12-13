import Fastify from 'fastify'

import { pool } from './database/index.js'
import notesRoutes from './modules/notes/notes.routes.js'

const app = Fastify({
  logger: true,
})

app.addHook('onClose', async () => {
  await pool.end()
})

app.register(notesRoutes, { prefix: '/api' })

app.get('/health', async () => {
  return {
    status: 'ok',
    service: 'api',
  }
})

export default app
