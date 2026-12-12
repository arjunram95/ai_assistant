import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["**/dist/**", "**/build/**", "**/drizzle/**", ".husky/**"]),
  js.configs.recommended,
  {
    languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended],
  },
]);
