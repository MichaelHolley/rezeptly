import { includeIgnoreFile } from '@eslint/compat';
import js from '@eslint/js';
import { plugin as shadcn } from '@shadcn/lint';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import { fileURLToPath } from 'node:url';
import ts from 'typescript-eslint';
import { loadConfig } from '@sveltejs/load-config';

const loadedConfig = await loadConfig('./', { traverse: false });
if (loadedConfig && 'error' in loadedConfig) throw loadedConfig.error;
const svelteConfig = loadedConfig?.config;

const gitignorePath = fileURLToPath(new URL('./.gitignore', import.meta.url));

export default ts.config(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs.recommended,
	prettier,
	...svelte.configs.prettier,
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off',
			// SvelteKit uses standard <a> tags for navigation without resolve()
			// TODO: revisit later to see if we can enable this rule
			// https://github.com/sveltejs/eslint-plugin-svelte/issues/1353
			'svelte/no-navigation-without-resolve': 'off',
			'no-nested-ternary': 'error',
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: '$app/server',
							importNames: ['form', 'command'],
							message:
								'Use adminForm/adminCommand from #lib/server/auth/permissions.js so every mutation checks write access.'
						}
					]
				}
			]
		}
	},
	{
		files: ['src/lib/server/auth/permissions.ts', 'src/lib/api/auth/auth.remote.ts'],
		rules: { 'no-restricted-imports': 'off' }
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		plugins: { shadcn },
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser,
				svelteConfig
			}
		},
		rules: {
			'shadcn/no-unknown-classes': 'error',
			'shadcn/no-inline-styles': 'error'
		}
	}
);
