import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'

import { identifyProblem } from '../src/modules/mentor/find-problem.js'

function useTestKey(t: TestContext) {
  const original = process.env.OPENAI_API_KEY

  process.env.OPENAI_API_KEY = 'test-only'
  t.after(() => {
    if (original === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = original
  })
}

test('problem lookup', async (t) => {
  useTestKey(t)
  let slug: string | null = 'reverse-linked-list'
  let status = 200
  let lookups = 0

  t.mock.method(globalThis, 'fetch', async (url: string, request: RequestInit) => {
    if (String(url) === 'https://leetcode.com/graphql/') {
      lookups++
      const body = JSON.parse(String(request.body))

      assert.deepEqual(body.variables, { slug })

      return Response.json(
        {
          data: {
            question: {
              questionFrontendId: '206',
              titleSlug: 'reverse-linked-list',
              title: 'Reverse Linked List',
              difficulty: 'Easy',
            },
          },
        },
        { status },
      )
    }
    const body = JSON.parse(String(request.body))

    assert.equal(body.tools, undefined)
    assert.equal(body.text.format.type, 'json_schema')
    assert.equal(body.text.format.strict, true)

    return Response.json({
      object: 'response',
      status: 'completed',
      output: [
        {
          type: 'message',
          content: [{ type: 'output_text', text: JSON.stringify({ slug }) }],
        },
      ],
    })
  })

  const input = 'I solved reverse linked list'
  const hit = await identifyProblem(input, async () => assert.fail('Unexpected prompt'))

  assert.equal(hit?.leetcodeId, 206)
  assert.equal(hit?.online?.difficulty, 'easy')
  status = 503
  assert.deepEqual(await identifyProblem(input, async () => '92'), { leetcodeId: 92 })
  status = 200
  slug = 'different-slug'
  assert.equal(await identifyProblem(input, async () => ''), null)
  slug = null
  assert.equal(await identifyProblem('ambiguous', async () => ''), null)
  await assert.rejects(
    identifyProblem('ambiguous', async () => '-1'),
    /Invalid/,
  )
  assert.equal(lookups, 3)
})
