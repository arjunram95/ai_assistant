# AI Assistant

A personal study notebook for the things I want to remember before my next interview.
I describe what I tried, where I got stuck and what finally clicked. The assistant
drafts a Markdown note I can review, save and revisit.

I'm starting with LeetCode. Building the notebook is also how I'm learning about
PostgreSQL, AI engineering and maintaining a TypeScript monorepo.

## A study session

```sh
pnpm notes "Solved Remove Nth Node From End of List in two passes independently. Reviewed the one-pass approach but haven't tried it."
```

With no number supplied, OpenAI proposes a URL slug from your description.
The CLI sends only that slug to LeetCode to fetch the displayed number, title
and difficulty. If lookup fails or the description is ambiguous, enter the
number or press Enter to cancel. Supplying a number upfront skips discovery.
Automatic discovery adds one model request to drafting.

Check the problem, category, draft and any proposed attempt. Type `y` to save
everything shown, `note` for the Markdown alone, or press Enter to discard.
The draft should keep my experience separate from interview advice. In this case,
the two-pass solution gets credit and the one-pass version is a follow-up to try.

```sh
pnpm notes 19
pnpm notes linked_list
pnpm notes --history linked_list
pnpm notes
```

These read one note, list a category, show category notes with attempts as JSON,
and list the notebook, respectively.
Reads use PostgreSQL directly and require no model key.

```sh
pnpm notes 19 "Revisited it. Solved in one pass. A dummy node helped me handle deleting the head."
```

An update sends the problem number, new text and previous Markdown to OpenAI for
a fresh draft. Review it carefully. Saving replaces the previous version, and
there's no revision history yet. The CLI rejects an update if the stored content
changed during review. Drafts use a billable request even if discarded. The app
doesn't store chat transcripts. Your shell may retain command arguments in history.

## Local setup

Use Node.js from `.nvmrc`, pnpm 12.29.0 and Docker Compose. From the repo root, run

```sh
nvm use
pnpm install
docker compose up -d postgres
```

Set these values in the ignored `apps/api/.env` file. The database URL matches the
local Compose service. The model key is only needed for AI features.

```dotenv
DATABASE_URL=postgresql://ai_assistant:local_dev_password@localhost:5432/ai_assistant
OPENAI_API_KEY=
AI_MODEL=gpt-6-luna
```

Once PostgreSQL is healthy, create the tables and seed the 22 DSA categories.

```sh
pnpm --filter @ai-assistant/api exec drizzle-kit migrate
pnpm --filter @ai-assistant/api db:seed
```

Upgrading from the message logging experiment? Migration 0004 stops if the
messages table contains data. Review and export those rows before clearing them.

## What lives where

- [Notes CLI](apps/api/src/notes-cli.ts) calls the [notes module](apps/api/src/modules/notes)
  directly. The terminal works without Fastify. The React playground runs separately.
- [Drizzle schemas](apps/api/src/database/schema) organise Markdown notes by notebook
  and category. A note can reference a problem. Each problem has at most one note.
  The CLI currently writes LeetCode notes only. Standalone notes are supported by
  the schema.
- A confirmed session appends one attempt in the same transaction as the note.
  Edits and review alone should produce no attempt. Check the preview to avoid
  recording a session twice. Missing assistance and duration stay unknown.
  Undated attempts use save time. Dates without times use local noon. Scores
  remain unset.
- `pnpm mentor` and `pnpm mentor --extract` are separate experiments for chat and
  structured extraction. Each line makes a separate request. Neither saves anything.
  Add `--debug` for timing and token details.

## Try a read-only problem lookup

Run `pnpm mentor --find --debug` and describe one problem to inspect the slug
extracted via Structured Outputs. A null slug skips the online lookup. The CLI prints the result from LeetCode directly.
The public GraphQL endpoint may change or block requests. The manual fallback
accepts your number without online verification. No catalogue import, database
connection or note creation is involved in this mode.

## Local notebook API

Start PostgreSQL as above. From the repository root, start Fastify in one terminal.

```sh
pnpm --filter @ai-assistant/api dev
```

Try these reads in a second terminal. They require no model key. The detail URL
uses the LeetCode number and returns the problem, current note and attempt history.
It returns 404 until you save a note for that problem.

```sh
api=http://localhost:3000/api
curl -sS "$api/categories"
curl -sS "$api/notes?category=linked_list"
curl -sS "$api/notes/206"
```

Generate a preview with a billable model call. Omit `leetcodeId` for automatic
lookup. A 422 response means the lookup needs an explicit number.

```sh
preview=$(mktemp)
curl -fsS "$api/notes/draft" --json '{"leetcodeId":206,"update":"Solved iteratively in 20 minutes."}' -o "$preview"
cat "$preview"
```

Only after reviewing the preview, send it back to save. Set `draft.attempt`
to null for a note-only save. A 409 means the note changed since preview.

```sh
curl -sS "$api/notes/save" --json "@$preview"
curl -sS "$api/notes/206"
```

This API is for local use with no authentication. The integration tests use
temporary tables on a migrated database and mock external model requests.

```sh
cd apps/api
node --import tsx --test test/*.ts
```

## Web theme playground

Run `pnpm --filter @ai-assistant/web dev` and open the URL printed by Vite.
Try Retro Light and Retro Dark, switch tabs and add a sample entry. Only the
theme choice persists. The playground uses no API or database.

## Repository checks

Frontend imports can use `@/` for `apps/web/src/`. The web lint rules flag long or complex
components for review. Use `pnpm lint:strict` to fail on warnings as well as errors.

Run `pnpm lint`, `pnpm format:check` and `pnpm --filter @ai-assistant/api typecheck`
from the root. Use `pnpm lint:fix` or `pnpm format` to apply automatic fixes.

Husky checks Conventional Commits locally, for example `feat(api): add notebook browsing`.
Run `pnpm run prepare` to restore the hook if needed.
