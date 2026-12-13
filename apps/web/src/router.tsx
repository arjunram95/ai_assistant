import { createRootRoute, createRoute, createRouter, Link } from '@tanstack/react-router'

import App from './App'
import { NotebookLayout } from './layouts/NotebookLayout'
import { ProblemNotePage } from './modules/notes/components/ProblemNotePage'
import { StudyUpdateForm } from './modules/notes/components/StudyUpdateForm'
import { TopicPage } from './modules/notes/components/TopicPage'
import { Playground } from './playground/Playground'

const root = createRootRoute({
  component: App,
  notFoundComponent: () => <Link to="/">Return to your notebook</Link>,
})
const notebook = createRoute({
  getParentRoute: () => root,
  id: 'notebook',
  component: NotebookLayout,
})
const home = createRoute({ getParentRoute: () => notebook, path: '/', component: StudyUpdateForm })
const note = createRoute({
  getParentRoute: () => notebook,
  path: 'notes/$leetcodeId',
  component: ProblemNotePage,
})
const topic = createRoute({
  getParentRoute: () => notebook,
  path: 'topics/$noteId',
  component: TopicPage,
})
const playground = createRoute({
  getParentRoute: () => root,
  path: 'playground',
  component: Playground,
})
const routeTree = root.addChildren([notebook.addChildren([home, note, topic]), playground])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
