import { pgTable, text } from 'drizzle-orm/pg-core'

export const notebooks = pgTable('notebooks', {
  slug: text('slug').primaryKey(),
  name: text('name').notNull().unique(),
})
