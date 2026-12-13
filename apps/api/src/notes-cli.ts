import { pool } from "./database/index.js";
import { categoryList } from "./database/category-list.js";
import { identifyProblem, parseId, type ProblemReference } from "./modules/mentor/find-problem.js";
import { draftNote } from "./modules/notes/draft.js";
import {
  categoryHistory,
  findProblem,
  listNotes,
  saveProblemNote,
} from "./modules/notes/notes.queries.js";
import { openTerminal } from "./terminal.js";

async function browse(category?: string) {
  const rows = await listNotes(category);
  if (rows.length) console.table(rows);
  else console.log("No matching notes yet.");
}

async function read(id: number) {
  const note = (await findProblem(id))?.note;
  console.log(note ? `# ${id}. ${note.title}\n\n${note.content}` : "No note yet.");
}

async function review(
  { leetcodeId, online }: ProblemReference,
  update: string,
  ask: (prompt: string) => Promise<string>,
) {
  const existing = await findProblem(leetcodeId);
  const previous = existing?.note?.content;
  const problem = online ?? existing?.problem;
  const draft = await draftNote(leetcodeId, update, previous, problem?.title);
  draft.title = existing?.note?.title ?? problem?.title ?? draft.title;
  draft.difficulty = problem?.difficulty ?? draft.difficulty;
  draft.category = existing?.note?.categorySlug ?? draft.category;

  console.log(
    `# ${leetcodeId}. ${draft.title} · ${draft.difficulty} · ${draft.category}\n\n${draft.content}\n`,
  );
  const action = previous ? "Replace note" : "Save note";
  if (draft.attempt) console.log("New attempt", draft.attempt);
  const answer = await ask(
    draft.attempt
      ? `${action} and append attempt? [y = both, note = note only, Enter = cancel] `
      : `${action}? [y/N] `,
  );
  if (answer.toLowerCase() === "note") draft.attempt = null;
  else if (!/^y(es)?$/i.test(answer)) return;
  await saveProblemNote(leetcodeId, draft, previous, online?.slug);
  console.log(draft.attempt ? "Note and attempt saved." : "Note saved.");
}

async function run() {
  const [key, ...words] = process.argv.slice(2);
  if (key === "--history") {
    if (words.length !== 1) throw new Error("Usage: pnpm notes --history linked_list");
    console.log(JSON.stringify(await categoryHistory(words[0]), null, 2));
    return;
  }
  if (!key) return browse();
  if (!words.length && categoryList.some((c) => c.slug === key)) return browse(key);
  const id = /^\d+$/.test(key) ? parseId(key) : undefined;
  const update = (id ? words : [key, ...words]).join(" ").trim();
  if (id && !update) return read(id);
  if (!update) return;
  if (!process.env.OPENAI_API_KEY?.trim())
    throw new Error("Set OPENAI_API_KEY in apps/api/.env to draft notes.");

  const { ask, close } = openTerminal();
  try {
    const match = id ? { leetcodeId: id } : await identifyProblem(update, ask);
    if (match) await review(match, update, ask);
  } finally {
    close();
  }
}

try {
  await run();
} catch (error) {
  console.error(
    error instanceof Error && error.name === "Error"
      ? error.message
      : "Note request failed. Check the database and model settings.",
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
