import adapter from '@sveltejs/adapter-static';
import { mdsvex } from 'mdsvex';
import { createHighlighter } from 'shiki';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { wikilinksPreprocessor } from './src/lib/utils/wikilinks-preprocessor.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const highlighter = await createHighlighter({
	themes: ['catppuccin-mocha'],
	langs: ['python', 'sql', 'javascript', 'typescript', 'bash', 'json', 'yaml', 'svelte', 'html', 'css', 'markdown', 'toml']
});

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.md'],
	preprocess: [
		wikilinksPreprocessor(),
		mdsvex({
			extensions: ['.md'],
			highlight: {
				highlighter: (code, lang) => {
					const html = highlighter.codeToHtml(code, {
						lang: lang || 'text',
						theme: 'catppuccin-mocha'
					});
					return `{@html \`${html.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`}`;
				}
			},
			layout: {
				_: join(__dirname, './src/lib/components/PostLayout.svelte')
			}
		})
	],
	kit: {
		adapter: adapter({
			pages: 'build',
			assets: 'build',
			fallback: '404.html',
			precompress: false,
			strict: true
		}),
		paths: {
			base: ''
		},
		prerender: {
			entries: ['*']
		}
	}
};

export default config;
