import { categoryList } from './category-list.js'
import { db, pool } from './index.js'
import { categories } from './schema/categories.js'
import { notebooks } from './schema/notebooks.js'

const notebookList = [
  { slug: 'leetcode', name: 'LeetCode' },
  { slug: 'system_design', name: 'System Design' },
  { slug: 'agentic_system_design', name: 'Agentic System Design' },
  { slug: 'general', name: 'General' },
]

try {
  await db.transaction(async (tx) => {
    await tx.insert(notebooks).values(notebookList).onConflictDoNothing({ target: notebooks.slug })
    await tx
      .insert(categories)
      .values([...categoryList])
      .onConflictDoNothing({ target: categories.slug })
  })
  console.log('Notebook and LeetCode category seed complete.')
} finally {
  await pool.end()
}
