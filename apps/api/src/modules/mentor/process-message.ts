import OpenAI from 'openai'

import { extractionFormat, extractionInstructions, studyUpdate } from './study-update.js'

function configuredModel() {
  return process.env.AI_MODEL?.trim() || 'gpt-6-luna'
}

export async function processMessage(
  input: string,
  { extract, debug }: { extract?: boolean; debug?: boolean } = {},
) {
  const client = new OpenAI({ timeout: 30_000, maxRetries: 0 })
  const start = performance.now()
  const response = await client.responses
    .create({
      model: configuredModel(),
      input,
      text: extract ? { format: extractionFormat } : undefined,
      instructions: extract
        ? extractionInstructions
        : [
            "You're a friendly personal learning mentor. Keep replies brief.",
            'For a study update, reflect the specific progress or difficulty without grading.',
            'Offer advice when asked. Never claim to have saved anything or seen past sessions.',
          ].join(' '),
      store: false,
      max_output_tokens: 1024,
    })
    .catch((error: unknown) => {
      const status = error instanceof OpenAI.APIError ? error.status : undefined

      throw new Error(
        `OpenAI request failed (${status ?? 'connection error'}). Check your key, model and connection.`,
      )
    })

  if (debug) logUsage(response, start)

  const reply = response.output_text.trim()

  if (response.status !== 'completed' || !reply) {
    throw new Error("The model didn't return a complete text reply.")
  }

  return {
    reply: extract ? studyUpdate.parse(JSON.parse(reply)) : reply,
    model: response.model,
    usage: response.usage && {
      input: response.usage.input_tokens,
      output: response.usage.output_tokens,
    },
  }
}

function logUsage(response: OpenAI.Responses.Response, start: number) {
  const details = [response.status, `${Math.round(performance.now() - start)} ms`]
  const reasoning = response.usage?.output_tokens_details?.reasoning_tokens
  const cached = response.usage?.input_tokens_details?.cached_tokens

  if (reasoning != null) details.push(`${reasoning} reasoning tokens`)
  if (cached != null) details.push(`${cached} cached tokens`)
  if (response.incomplete_details?.reason) details.push(response.incomplete_details.reason)
  console.error('[debug]', details.join(' · '))
}
