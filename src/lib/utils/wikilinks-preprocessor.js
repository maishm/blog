/**
 * SvelteKit preprocessor that converts Obsidian-style [[wikilinks]] to standard
 * markdown [links](/writing/slug) BEFORE mdsvex parses the content.
 *
 * This runs at the string level, avoiding AST issues with [[]] in remark.
 */
export function wikilinksPreprocessor() {
    return {
        markup({ content, filename }) {
            if (!filename?.endsWith('.md')) return;

            const wikiRegex = /\[\[([^\]]+)\]\]/g;
            let result = content;

            result = result.replace(wikiRegex, (_, match) => {
                const parts = match.split('|');
                const target = parts[0].trim();
                const display = parts.length > 1 ? parts[1].trim() : target;
                const slug = target.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                return `[${display}](/writing/${slug})`;
            });

            if (result !== content) {
                return { code: result };
            }
        }
    };
}
