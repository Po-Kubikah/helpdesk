import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['**/dist/**', '**/dist-test/**'] },
  {
    files: ['apps/**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    rules: { eqeqeq: 'error' },
  },
  {
    // test() з node:test повертає Promise, але чекати на нього не потрібно
    files: ['apps/api/test/**/*.ts'],
    rules: {
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            { from: 'package', package: 'node:test', name: 'test' },
          ],
        },
      ],
    },
  },
  {
    files: ['demos/**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: { globals: { console: 'readonly', URL: 'readonly' } },
    rules: { eqeqeq: 'error' },
  },
  prettier, // останнім: вимикає правила, що сперечаються з Prettier
);
