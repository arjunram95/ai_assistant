# Study notebook UI

Follow the [local setup](../../README.md#local-setup), then run `pnpm dev` from
the repository root. Vite proxies `/api` to Fastify on port 3000. The model key
belongs in the API environment.

## Follow a study update

1. [TanStack Router](src/router.tsx) opens the [study update form](src/modules/notes/components/StudyUpdateForm.tsx)
   at `/`. Starting from an existing page fixes the destination.
2. [NoteReview](src/modules/notes/components/NoteReview.tsx) shows the destination
   and editable Markdown. A LeetCode draft can include an optional attempt.
3. [TanStack Query mutations](src/modules/notes/api/notes.mutations.ts) keep the
   save key for the lifetime of the review and invalidate cached notes after success.
4. [ProblemNotePage](src/modules/notes/components/ProblemNotePage.tsx) loads a
   problem by LeetCode number at `/notes/$leetcodeId`.
   [TopicPage](src/modules/notes/components/TopicPage.tsx) loads a topic by its
   database note ID at `/topics/$noteId`.

## Theme

The [MUI theme](src/theme/retro.ts) defines the light and dark palettes,
typography and component styles. Open `/playground` to preview changes with sample data.
