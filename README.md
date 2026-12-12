# AI Assistant

A personal AI-powered learning companion designed to help me learn more effectively, track progress, identify knowledge gaps, and improve over time.

The goal is to build more than a conventional chatbot: an assistant that understands my learning history, remembers important context, challenges my understanding, and provides useful recommendations based on my goals.

## Project Goals

- Maintain structured records of learning activities and progress.
- Remember problem-solving attempts, explanations, mistakes, and concepts.
- Identify recurring weaknesses and knowledge gaps.
- Provide interactive quizzes and knowledge checks.
- Recommend relevant exercises and revision activities.
- Make AI decisions and actions transparent and understandable.
- Keep learning goals and preferences under user control.

## Initial Scope

The first iteration focuses on **Data Structures and Algorithms (DSA)**.

LeetCode activity will initially be recorded manually. The project will evolve incrementally, with system design, AI engineering, and other learning areas considered later.

## Tech Stack

| Area            | Technology       |
| --------------- | ---------------- |
| Language        | TypeScript       |
| Frontend        | React, Vite      |
| Backend         | Node.js, Fastify |
| Database        | PostgreSQL       |
| ORM             | Drizzle ORM      |
| Package manager | pnpm             |
| Monorepo        | pnpm workspaces  |
| Local database  | Docker Compose   |
| Version control | Git, GitHub      |

## Project Structure

```text
ai_assistant/
├── apps/
│   ├── web/                 # React frontend
│   └── api/                 # Fastify backend
│       └── src/
│           ├── database/    # Database connection and schema
│           ├── modules/     # API modules
│           └── plugins/     # Fastify plugins
├── packages/
│   └── shared/              # Shared TypeScript code
├── docker-compose.yml       # Local PostgreSQL
├── pnpm-workspace.yaml
├── package.json
└── .nvmrc
```

## Prerequisites

- Node.js 26.15.0
- pnpm 12.29.0
- Docker Desktop
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone git@github.com:arjunram95/ai_assistant.git
cd ai_assistant
```

### 2. Set up Node.js and dependencies

```bash
nvm use
corepack enable
pnpm install
```

### 3. Start PostgreSQL

```bash
docker compose up -d postgres
```

PostgreSQL runs locally on port `5432`.

### 4. Configure the API environment

Create `apps/api/.env`:

```env
DATABASE_URL=postgresql://ai_assistant:local_dev_password@localhost:5432/ai_assistant
```

### 5. Start the backend

```bash
pnpm --filter @ai-assistant/api dev
```

The API runs on `http://localhost:3000`.

Health check: `http://localhost:3000/health`

### 6. Start the frontend

In another terminal:

```bash
pnpm --filter @ai-assistant/web dev
```

Vite will display the local frontend URL in the terminal.

## Development Principles

- Prefer simple, maintainable solutions over premature abstractions.
- Keep application logic separate from AI-specific logic.
- Use deterministic application code for operations that do not require AI.
- Store important learning information as structured data rather than relying exclusively on conversation history.
- Make AI operations observable, with clear explanations of their actions and decisions.
- Build incrementally and introduce complexity only when justified by actual requirements.

## Project Status

**Foundation setup completed.**

- [x] Monorepo initialized
- [x] React + Vite frontend scaffolded
- [x] Fastify backend scaffolded
- [x] PostgreSQL configured locally using Docker Compose
- [x] Drizzle ORM integrated
- [x] Git repository initialized
- [x] GitHub repository created and initial commit pushed

Application requirements, domain modeling, and AI architecture are still to be designed.

---

A personal project focused on learning, experimentation, and building something genuinely useful.
