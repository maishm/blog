/**
 * Remark plugin to transform Obsidian-style [[wikilinks]] into standard markdown links.
 * [[Page Name]] → [Page Name](/writing/page-name)
 * [[Page Name|Display Text]] → [Display Text](/writing/page-name)
 */
export function remarkWikilinks() {
    return (tree) => {
        visitText(tree);
    };
}

function visitText(node) {
    if (node.type === 'text' && node.value && node.value.includes('[[')) {
        // Replace wikilinks in text nodes
        const regex = /\[\[([^\]]+)\]\]/g;
        const parts = [];
        let lastIdx = 0;
        let match;

        while ((match = regex.exec(node.value)) !== null) {
            // Text before the wikilink
            if (match.index > lastIdx) {
                parts.push({
                    type: 'text',
                    value: node.value.slice(lastIdx, match.index)
                });
            }

            const inner = match[1];
            const pipeIdx = inner.indexOf('|');
            const target = pipeIdx >= 0 ? inner.slice(0, pipeIdx).trim() : inner.trim();
            const display = pipeIdx >= 0 ? inner.slice(pipeIdx + 1).trim() : inner.trim();
            const slug = target.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

            parts.push({
                type: 'link',
                url: `/writing/${slug}`,
                children: [{ type: 'text', value: display }]
            });

            lastIdx = match.index + match[0].length;
        }

        // Remaining text
        if (lastIdx < node.value.length) {
            parts.push({
                type: 'text',
                value: node.value.slice(lastIdx)
            });
        }

        if (parts.length > 0) {
            // Replace this node with the parts
            node._wikiParts = parts;
        }
    }

    if (node.children) {
        for (let i = 0; i < node.children.length; i++) {
            visitText(node.children[i]);
            // Expand any nodes that were split
            if (node.children[i]._wikiParts) {
                const parts = node.children[i]._wikiParts;
                node.children.splice(i, 1, ...parts);
                i += parts.length - 1;
            }
        }
    }
}
