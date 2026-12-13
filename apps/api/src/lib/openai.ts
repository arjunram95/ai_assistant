import OpenAI from 'openai'

export function createModelClient() {
  const client = new OpenAI({ timeout: 30_000, maxRetries: 0 })
  const model = process.env.AI_MODEL?.trim() || 'gpt-6-luna'

  return { client, model }
}
