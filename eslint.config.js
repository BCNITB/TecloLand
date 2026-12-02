import { defineConfig } from 'eslint/config';
import svelte from 'eslint-plugin-svelte';
import ts from 'typescript-eslint';
import svelteConfig from './svelte.config.js';

const forbid = (group, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
});

export default defineConfig(
  { ignores: ['dist/', 'release/', 'coverage/', 'test-results/', 'playwright-report/'] },
  ...ts.configs.recommended,
  ...svelte.configs.recommended,
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: ts.parser, extraFileExtensions: ['.svelte'], svelteConfig } },
    rules: { 'no-undef': 'off' },
  },
  // Límites entre módulos (docs/ARQUITECTURA.md, sección 2).
  {
    files: ['src/core/**'],
    rules: forbid(
      ['svelte', 'svelte/*', 'phaser', '**/ui/**', '**/games/**'],
      'core no depende de Svelte, Phaser, ui ni games.',
    ),
  },
  { files: ['src/games/**'], rules: forbid(['**/ui/**'], 'games no depende de ui.') },
);
