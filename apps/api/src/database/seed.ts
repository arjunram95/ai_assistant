import { categoryList } from "./category-list.js";
import { db, pool } from "./index.js";
import { categories } from "./schema/categories.js";

try {
  const inserted = await db
    .insert(categories)
    .values(categoryList)
    .onConflictDoNothing({ target: categories.slug })
    .returning({ slug: categories.slug });

  console.log(`Added ${inserted.length} categories.`);
} finally {
  await pool.end();
}
