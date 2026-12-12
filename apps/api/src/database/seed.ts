import { db, pool } from "./index.js";
import { categories } from "./schema/categories.js";

const categoryList = [
  { slug: "arrays_and_strings", name: "Arrays & Strings" },
  { slug: "hash_maps", name: "Hash Maps" },
  { slug: "two_pointers", name: "Two Pointers" },
  { slug: "sliding_window", name: "Sliding Window" },
  { slug: "matrix", name: "Matrix" },
  { slug: "intervals", name: "Intervals" },
  { slug: "stack", name: "Stack" },
  { slug: "queue", name: "Queue" },
  { slug: "linked_list", name: "Linked List" },
  { slug: "binary_tree", name: "Binary Tree" },
  { slug: "binary_search_tree", name: "Binary Search Tree" },
  { slug: "graph", name: "Graph" },
  { slug: "trie", name: "Trie" },
  { slug: "backtracking", name: "Backtracking" },
  { slug: "divide_and_conquer", name: "Divide & Conquer" },
  { slug: "binary_search", name: "Binary Search" },
  { slug: "heap", name: "Heap / Priority Queue" },
  { slug: "bit_manipulation", name: "Bit Manipulation" },
  { slug: "math_and_geometry", name: "Math & Geometry" },
  { slug: "dp_1d", name: "1D Dynamic Programming" },
  { slug: "dp_multidimensional", name: "Multidimensional Dynamic Programming" },
  { slug: "greedy", name: "Greedy" },
];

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
