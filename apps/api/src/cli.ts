import 'dotenv/config'

import { identifyProblem } from './modules/mentor/find-problem.js'
import { processMessage } from './modules/mentor/process-message.js'
import { openTerminal } from './terminal.js'

const find = process.argv.includes('--find')
const extract = process.argv.includes('--extract')
const debug = process.argv.includes('--debug')

async function handleInput(input: string, ask: (prompt: string) => Promise<string>) {
  if (find) {
    const match = await identifyProblem(input, ask, debug)

    if (!match) return
    const { leetcodeId, online } = match

    console.log(
      online
        ? `#${leetcodeId} · ${online.title} · ${online.difficulty}\nhttps://leetcode.com/problems/${online.slug}/`
        : `#${leetcodeId} (entered manually)`,
    )

    return
  }

  const { reply, model, usage } = await processMessage(input, { extract, debug })

  console.log(typeof reply === 'string' ? reply : JSON.stringify(reply, null, 2))
  console.log(
    model,
    usage ? `· ${usage.input} in / ${usage.output} out (tokens)` : '· usage unavailable',
  )
}

function inputPrompt() {
  if (find) return 'Find> '

  return extract ? 'Extract> ' : 'You> '
}

async function run() {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    console.error('Set OPENAI_API_KEY in apps/api/.env before starting the mentor.')
    process.exitCode = 1

    return
  }
  const { ask, close } = openTerminal()
  const prompt = inputPrompt()

  console.log('Mentor · Each message stands alone. Chat is not saved. Type /exit to quit.')
  while (true) {
    const input = await ask(prompt)

    if (input === '/exit') break
    if (!input) continue
    try {
      await handleInput(input, ask)
    } catch (error) {
      console.error(error instanceof Error ? error.message : 'Mentor request failed.')
      if (!process.stdin.isTTY) process.exitCode = 1
    }
  }
  close()
}

await run()
