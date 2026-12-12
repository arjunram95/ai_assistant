# AI Assistant

A personal AI-powered learning companion that develops an evolving understanding of its user's knowledge, abilities and learning journey.

## Motivation

Traditional learning trackers require manual data entry and often reduce progress to statistics such as the number of problems solved.

This project explores a different approach: a conversational AI mentor that understands the learner through natural interactions and maintains useful structured information behind the scenes.

It is also a personal playground for exploring software engineering and AI engineering.

## Initial Scope

The initial learning domain is Data Structures and Algorithms (DSA).

The user should be able to naturally discuss:

- Problems attempted.
- Concepts understood.
- Difficulties encountered.
- Solutions and reasoning.
- Areas of uncertainty.
- Improvements over time.

The AI should ask relevant follow-up questions when necessary, extract meaningful information, maintain learning records and gradually develop a learner profile.

## Product Principles

- Conversation is the primary interface.
- The AI handles record-keeping and structured data entry.
- Assessments should be meaningful and grounded in available evidence.
- The mentor should be encouraging, intellectually honest and appropriately challenging.
- Learning should feel engaging rather than punitive.
- The application should reduce administrative effort, not create more of it.

## Technology Stack

| Component            | Technology     |
| -------------------- | -------------- |
| Language             | TypeScript     |
| Backend              | Fastify        |
| Database             | PostgreSQL     |
| ORM                  | Drizzle        |
| Package manager      | pnpm           |
| Repository structure | Monorepo       |
| Local infrastructure | Docker Compose |
| Future frontend      | React and Vite |
| AI integration       | To be decided  |

## First Iteration

The first iteration will focus on:

- Terminal-based conversations with an AI mentor.
- Persistent conversation history.
- AI-driven extraction of learning information.
- Structured learning records stored in PostgreSQL.
- Retrieval of relevant learning context during future conversations.

The frontend will be developed later, once the core experience has matured.

## Open Design Questions

The following are intentionally undecided:

- Learning data model.
- Competency representation and scoring.
- Context retrieval strategy.
- LLM provider and integration approach.
- Mentor autonomy and proactive recommendations.
- AI evaluation and observability.

These decisions will evolve through experimentation and actual usage rather than being finalised prematurely.

## Project Philosophy

This is a personal project without commercial objectives or delivery deadlines.

The development process itself is part of the experience. Simplicity, curiosity, experimentation and enjoyment guide its evolution.

## Try the terminal mentor

Add `OPENAI_API_KEY` to the ignored `apps/api/.env`. Optionally set
`AI_MODEL=gpt-6-luna` to override the model with another Responses API model.
Run `pnpm mentor` from the repository root. No Fastify or PostgreSQL server is needed.

Each non-empty line sends one independent, billable request to OpenAI with
`store: false`. The CLI prints the reply and token counts. It doesn't save
learning records or conversation history yet. Type `/exit` to quit.

Use `pnpm mentor --extract` to preview DSA attempts as validated JSON.
Unknown details can be null. Try describing an independent solution followed
by a review of another approach and check which approach gets credit.
Validation checks the shape and allowed values. Review the interpretation
yourself, especially any inferred LeetCode metadata.

Add `--debug` to either mode for one line on stderr with response status,
elapsed time, and reasoning and cached token counts when available.

## Repository checks

From the root, use `pnpm lint` and `pnpm format:check` to review the workspace.
Use `pnpm lint:fix` for automatic ESLint fixes and `pnpm format` to apply Prettier.
Generated migrations and the lockfile are excluded from formatting.

During installation, Husky sets up a local commit message check. Run
`pnpm run prepare` to restore it if needed. Use Conventional Commits with an
optional scope, for example `feat(api): record an attempt` or `docs: update setup`.
