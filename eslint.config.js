import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import { defineConfig, globalIgnores } from 'eslint/config'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import tseslint from 'typescript-eslint'

const declarations = ['const', 'let', 'var']

export default defineConfig([
  globalIgnores(['**/dist/**', '**/build/**', '**/drizzle/**', '.husky/**']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended],
    languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } },
    plugins: { '@stylistic': stylistic, 'simple-import-sort': simpleImportSort },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: 'import', next: '*' },
        { blankLine: 'any', prev: 'import', next: 'import' },
        { blankLine: 'always', prev: declarations, next: '*' },
        { blankLine: 'any', prev: declarations, next: declarations },
        {
          blankLine: 'always',
          prev: '*',
          next: ['function', 'return', 'export', 'type', 'interface'],
        },
        { blankLine: 'always', prev: ['function', 'type', 'interface'], next: '*' },
      ],
      'simple-import-sort/imports': 'error',
      'no-duplicate-imports': 'error',
      curly: ['error', 'multi-line'],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            ':matches(ForStatement, ForOfStatement, ForInStatement, WhileStatement, DoWhileStatement) > :not(BlockStatement).body',
          message: 'Use braces for loop bodies.',
        },
      ],
      'max-lines': ['warn', { max: 200, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['warn', { max: 60, skipBlankLines: true, skipComments: true }],
      'max-depth': ['warn', 3],
      complexity: ['warn', 10],
      'max-params': ['warn', 4],
      'no-nested-ternary': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
    },
  },
])
