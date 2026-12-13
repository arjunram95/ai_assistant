# ai_assistant

A personal notebook for LeetCode, System Design, Agentic System Design and
general learning. I describe one thing I learned and review a Markdown draft
before saving it.

> I learned that virtual nodes give a server multiple positions on the ring.
> I still don't know how many to choose.

The assistant can put this under **System Design → Consistent Hashing**.
It should keep my open question and stick to what I said. LeetCode notes also
have a problem number, a category and optional attempts.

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

Once PostgreSQL is healthy, create the tables and seed four notebooks and 22 LeetCode categories.

```sh
pnpm --filter @ai-assistant/api exec drizzle-kit migrate
pnpm --filter @ai-assistant/api db:seed
```

If your database already uses `0000_notebook_baseline`, run the same migration
command to apply pending changes in place. Re-running the seed skips existing slugs.
If you still have the six migrations from before the baseline, export your data
and use a separate fresh database for the current schema.

## Use the notebook

From the repository root, start the React app and Fastify together.

```sh
pnpm dev
```

Open the URL printed by Vite (usually [localhost:5173](http://localhost:5173)).
On subsequent visits, make sure PostgreSQL is running before starting the app.

1. **Study update.** Describe a topic or problem at `/`. Leave the LeetCode
   number blank for automatic routing, or supply it to skip identification.
2. **Review.** Check the notebook and title. Go back to clarify the input if the
   match looks wrong. Edit the Markdown before saving. For LeetCode, uncheck
   **Record this attempt** to save just the note and original input.
3. **Revisit.** Search the sidebar or browse by notebook. Open a topic and
   choose **Add what you learned** to update that page directly. LeetCode
   problems also have an Attempts tab.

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

**Identify.** Automatic routing sends the update and a catalogue of non-LeetCode
note IDs, titles and notebook slugs to OpenAI. The model proposes an existing
topic, a new topic or a LeetCode URL slug. Only that slug goes to LeetCode.
If lookup fails, enter the problem number manually. A supplied number bypasses
online verification.

**Draft.** OpenAI receives the update, selected title and previous Markdown if
available. A problem draft also includes the LeetCode number and time context.
The prompt asks for faithful editing without unsolicited advice. Check for errors
before saving. Drafting uses one billable request and automatic routing adds
one more. Reading notes requires no model key.

**Save.** Each review gets a UUID. The API records it with a hash of the
validated preview in `study_entries`. The input, note, link and any problem
or attempt commit together. Retrying the same save from the open review returns
the original result. A new review gets a fresh key, even for the same problem.

### How the seven tables fit together

- `notebooks` provides LeetCode, System Design, Agentic System Design and General.
  Every row in `notes` belongs directly to one notebook via a stable slug. Titles are unique
  within each notebook, ignoring case.
- Only LeetCode notes have a problem, and each problem can have at most one note.
  `problems` holds the LeetCode number and references one of the fixed `categories`.
  The `attempts` table records individual sessions for a problem.
- `study_entries` stores the exact input returned in the approved preview's `update`
  field. The `note_entries` table links each input to the note it contributed to.

### Current limits

- Saving replaces the Markdown. Original inputs are preserved, but old Markdown versions cannot be restored.
- Starting another review for the same session can record a second attempt. Unknown assistance
  and duration stay unset. Undated attempts use save time and dates without a
  time use local noon. Attempts are not scored.
- Each update targets one page. Multi-topic drafts and a view of original inputs are future work.

## Code review guide

Follow one session through the code in this order.

| Area                | Where to start                                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web navigation      | [TanStack Router routes](apps/web/src/router.tsx) and [notebook layout](apps/web/src/layouts/NotebookLayout.tsx)                                                                                       |
| Draft and review    | [Study update form](apps/web/src/modules/notes/components/StudyUpdateForm.tsx) and [review screen](apps/web/src/modules/notes/components/NoteReview.tsx)                                               |
| Server state        | [TanStack Query keys, requests and mutations](apps/web/src/modules/notes/api)                                                                                                                          |
| HTTP boundary       | [Fastify routes and request validation](apps/api/src/modules/notes/notes.routes.ts)                                                                                                                    |
| AI workflow         | [Prepare a note](apps/api/src/modules/notes/prepare-note.ts), [identify a topic or problem](apps/api/src/modules/notes/identify.ts) and [generate a draft](apps/api/src/modules/notes/draft.ts)        |
| Validation          | [Note schemas](apps/api/src/modules/notes/notes.schema.ts)                                                                                                                                             |
| Model configuration | [OpenAI client](apps/api/src/lib/openai.ts)                                                                                                                                                            |
| Storage             | [Save transaction and retries](apps/api/src/modules/notes/save-note.ts), [problem queries](apps/api/src/modules/notes/notes.queries.ts), [topic queries](apps/api/src/modules/notes/topics.queries.ts) |
| Database            | [Drizzle schemas](apps/api/src/database/schema) and [migrations](apps/api/drizzle)                                                                                                                     |
| Verification        | [API tests](apps/api/test)                                                                                                                                                                             |

## Local notebook API

The API runs locally without authentication. Keep it on localhost. If you already
ran `pnpm dev`, skip this command. To run Fastify alone from the root, use

```sh
pnpm --filter @ai-assistant/api dev
```

Try these reads in a second terminal. They require no model key. Topic detail
uses the note ID. LeetCode detail uses the problem number and includes attempts.
The example IDs return 404 until those notes exist.

```sh
api=http://localhost:3000/api
curl -sS "$api/notebooks"
curl -sS "$api/topics"
curl -sS "$api/topics/1"
curl -sS "$api/categories"
curl -sS "$api/notes?category=linked_list"
curl -sS "$api/notes/206"
```

Generate a preview with a billable model call. Supply `noteId` for an existing topic,
`leetcodeId` for a problem, or neither for automatic lookup. A 422 response means the lookup needs an explicit number.

```sh
preview=$(mktemp)
curl -fsS "$api/notes/draft" --json '{"leetcodeId":206,"update":"Solved iteratively in 20 minutes."}' -o "$preview"
cat "$preview"
```

Review the preview and send it back with the original `update` field intact. For LeetCode, set `draft.attempt`
to null for a note-only save. Generate one UUID per review. Retry the same save
with the same key to receive the original result without duplicating history.
A 409 means the preview is stale or the key was already used with different data.

```sh
key=$(node -p "crypto.randomUUID()")
curl -sS "$api/notes/save" -H "Idempotency-Key: $key" --json "@$preview"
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
