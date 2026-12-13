# ai_assistant

A personal LeetCode notebook. After practising, I want to jot down what I tried
and come back later to see what changed between attempts.

> I solved Remove Nth Node From End of List in two passes on my own. I watched
> the one-pass solution but haven't tried it yet.

The assistant drafts a Markdown note and proposes an attempt. In this example,
the two-pass solution counts as independent work. The one-pass approach belongs
in the note as something to try next.

This is also my hobby project for learning AI engineering, PostgreSQL and how
to maintain a TypeScript monorepo. I'm starting with one workflow I use regularly.

## Local setup

Use Node.js from `.nvmrc`, pnpm 12.29.0 and Docker Compose. From the repo root, run

```sh
nvm use
pnpm install
docker compose up -d postgres
```

For a fresh checkout, copy [the example environment file](apps/api/.env.example).
The command preserves an existing local configuration.

```sh
cp -n apps/api/.env.example apps/api/.env
```

Set `OPENAI_API_KEY` in `apps/api/.env` for AI features. The example database URL
matches Docker Compose. `AI_MODEL` selects the model for both lookup and drafting.

Once PostgreSQL is healthy, create the tables and seed the 22 DSA categories.

```sh
pnpm --filter @ai-assistant/api exec drizzle-kit migrate
pnpm --filter @ai-assistant/api db:seed
```

Upgrading from the message logging experiment? Migration 0004 stops if the
messages table contains data. Review and export those rows before clearing them.

## Use the notebook

From the repository root, start the React app and Fastify together.

```sh
pnpm dev
```

Open the URL printed by Vite (usually [localhost:5173](http://localhost:5173)).
On subsequent visits, make sure PostgreSQL is running before starting the app.

1. **Log practice.** At `/`, describe one session. Give the LeetCode number if
   you know it, or let the assistant look it up.
2. **Review the draft.** Check the matched problem, category and attempt.
   Edit the Markdown or uncheck **Record this attempt** to save only the note.
3. **Save and revisit.** Search the sidebar by title or number, or browse by
   category. Each problem has one current note and a separate history of attempts.
4. **Log another session.** Open the saved problem (for example, `/notes/19`).
   The next draft incorporates the previous note and skips problem lookup.

The [theme playground](http://localhost:5173/playground) uses sample data.
You can try light and dark themes there without changing your notebook.

## How a session becomes a note

```mermaid
flowchart LR
  Web[React notebook] -->|/api| API[Fastify]
  API --> Notes[Notes module]
  Notes -->|Identify and draft| AI[OpenAI]
  Notes -->|Look up slug| LC[LeetCode]
  Notes -->|Drizzle ORM| DB[(PostgreSQL)]
```

**Identify.** Without a number, OpenAI proposes a problem URL slug using
Structured Outputs. Only the slug goes to LeetCode to fetch the displayed
number, title and difficulty. If there is no match, supply the number yourself.
A supplied number skips lookup and is accepted without online verification.

**Draft.** The app reads any existing note and sends the problem number, study
update, previous Markdown and available title to OpenAI. A structured response
keeps the editable Markdown separate from the optional attempt. Drafting uses
one billable model request, even if you discard the result. Automatic identification
adds another request. Browsing saved notes requires no model key.

**Save.** Only approval writes to PostgreSQL. A transaction saves the problem,
note and any approved attempt together. The LeetCode number identifies the
problem, so revisiting it updates the same note. If the stored text changed
during review, the save is rejected. Reopen the note before trying again.

### Current limits

- Saving replaces the Markdown. There is no note revision history or stored chat transcript.
- Check the attempt preview to avoid recording a session twice. Unknown assistance
  and duration stay unset. Undated attempts use save time and dates without a
  time use local noon. Attempts are not scored.
- The schema can hold standalone notes. The current workflow only creates
  LeetCode notes. General topics and system design are future ideas.

## Code review guide

Follow one session through the code in this order.

| Area                | Where to start                                                                                                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web navigation      | [TanStack Router routes](apps/web/src/router.tsx) and [notebook layout](apps/web/src/layouts/NotebookLayout.tsx)                                                                              |
| Draft and review    | [Practice form](apps/web/src/modules/notes/components/PracticeForm.tsx) and [review screen](apps/web/src/modules/notes/components/NoteReview.tsx)                                             |
| Server state        | [TanStack Query keys, requests and mutations](apps/web/src/modules/notes/api)                                                                                                                 |
| HTTP boundary       | [Fastify routes and request validation](apps/api/src/modules/notes/notes.routes.ts)                                                                                                           |
| AI workflow         | [Prepare a note](apps/api/src/modules/notes/prepare-note.ts), [identify a problem](apps/api/src/modules/problems/find-problem.ts) and [generate a draft](apps/api/src/modules/notes/draft.ts) |
| Validation          | [Note schemas](apps/api/src/modules/notes/notes.schema.ts)                                                                                                                                    |
| Model configuration | [OpenAI client](apps/api/src/lib/openai.ts)                                                                                                                                                   |
| Storage             | [Queries and transactions](apps/api/src/modules/notes/notes.queries.ts), [Drizzle schemas](apps/api/src/database/schema) and [migrations](apps/api/drizzle)                                   |
| Verification        | [API tests](apps/api/test)                                                                                                                                                                    |

## Local notebook API

The API runs locally without authentication. Keep it on localhost. If you already
ran `pnpm dev`, skip this command. To run Fastify alone from the root, use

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

## Continuous integration

[GitHub Actions](.github/workflows/ci.yml) runs on pull requests targeting `main`
and pushes to `main`. It checks lint, formatting and API types, runs mocked lookup
tests and builds both apps. No PostgreSQL service or OpenAI key is needed.
Use `pnpm --filter @ai-assistant/api test:unit` to run just the `*.test.ts` files.

[SonarQube Cloud](https://sonarcloud.io/) runs separately through its GitHub app.
To enable it, import this repository as one project and select automatic analysis.
[Analysis scope](.sonarcloud.properties) covers both apps and labels the API tests
separately. No Sonar token is needed in Actions. This setup does not report test coverage.

## Repository checks

Frontend imports can use `@/` for `apps/web/src/`. Shared TypeScript rules flag long or complex
functions for review. Use `pnpm lint:strict` to fail on warnings as well as errors.

Run these from the repository root. The API [editor configuration](apps/api/tsconfig.json)
checks source, tests and Drizzle configuration. The [build configuration](apps/api/tsconfig.build.json)
emits only application code into `apps/api/dist`.

```sh
pnpm lint:strict
pnpm format:check
pnpm --filter @ai-assistant/api typecheck
pnpm --filter @ai-assistant/api build
pnpm --filter @ai-assistant/web build
```

Run the API tests against a migrated local database. Integration tests use temporary
tables and mock external requests. Run the suite from the repository root.

```sh
pnpm test
```

Use `pnpm lint:fix` and `pnpm format` for automatic fixes.

Before each commit, lint-staged runs ESLint fixes on staged TypeScript and JavaScript
and formats supported staged files with Prettier. Braces are optional for single-line
conditionals and required for multiline conditionals and loops.

Husky checks Conventional Commits locally, for example `feat(api): add notebook browsing`.
Run `pnpm run prepare` to restore the hook if needed.
