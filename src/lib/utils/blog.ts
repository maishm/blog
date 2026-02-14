export interface Post {
    title: string;
    date: string;
    description: string;
    tags: string[];
    published: boolean;
    slug: string;
    readingTime: string;
}

export interface GraphData {
    nodes: GraphNode[];
    links: GraphLink[];
}

export interface GraphNode {
    id: string;
    title: string;
    slug: string;
    tags: string[];
}

export interface GraphLink {
    source: string;
    target: string;
}

export function getReadingTime(content: string): string {
    const words = content.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
}

/**
 * Resolve Obsidian [[wikilinks]] to standard markdown links.
 * [[Page Name]] → [Page Name](/writing/page-name)
 * [[Page Name|Display Text]] → [Display Text](/writing/page-name)
 */
export function resolveWikilinks(content: string): string {
    return content.replace(/\[\[([^\]]+)\]\]/g, (_, match: string) => {
        const parts = match.split('|');
        const target = parts[0].trim();
        const display = parts.length > 1 ? parts[1].trim() : target;
        const slug = target.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        return `[${display}](/writing/${slug})`;
    });
}

/**
 * Extract all wikilink targets from content for graph building.
 */
export function extractLinks(content: string): string[] {
    const links: string[] = [];
    const wikiRegex = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
    let match;
    while ((match = wikiRegex.exec(content)) !== null) {
        const slug = match[1].trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        links.push(slug);
    }
    // Also extract standard markdown links to /writing/
    const mdRegex = /\[([^\]]+)\]\(\/writing\/([^)]+)\)/g;
    while ((match = mdRegex.exec(content)) !== null) {
        links.push(match[2]);
    }
    return [...new Set(links)];
}

export async function getPosts(): Promise<Post[]> {
    const modules = import.meta.glob('/content/writing/*.md', { eager: true });
    const rawModules = import.meta.glob('/content/writing/*.md', {
        eager: true,
        query: '?raw',
        import: 'default'
    });

    const posts: Post[] = [];

    for (const [path, module] of Object.entries(modules)) {
        const mod = module as {
            metadata: Record<string, unknown>;
            default: { render: () => { html: string } };
        };

        const slug = path.split('/').pop()?.replace('.md', '') ?? '';
        const metadata = mod.metadata;

        // Default to NOT published — must explicitly set published: true
        if (metadata.published !== true) continue;

        const raw = (rawModules[path] as string) || '';
        const readingTime = getReadingTime(raw);

        posts.push({
            title: (metadata.title as string) || slug,
            date: (metadata.date as string) || '',
            description: (metadata.description as string) || '',
            tags: (metadata.tags as string[]) || [],
            published: true,
            slug,
            readingTime
        });
    }

    return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getGraphData(): Promise<GraphData> {
    const modules = import.meta.glob('/content/writing/*.md', {
        eager: true,
        query: '?raw',
        import: 'default'
    });
    const postModules = import.meta.glob('/content/writing/*.md', { eager: true });

    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];
    const slugSet = new Set<string>();

    // Build node list from published posts
    for (const [path, module] of Object.entries(postModules)) {
        const mod = module as { metadata: Record<string, unknown> };
        const slug = path.split('/').pop()?.replace('.md', '') ?? '';
        if (mod.metadata.published !== true) continue;

        slugSet.add(slug);
        nodes.push({
            id: slug,
            title: (mod.metadata.title as string) || slug,
            slug,
            tags: (mod.metadata.tags as string[]) || []
        });
    }

    // Extract links
    for (const [path, rawContent] of Object.entries(modules)) {
        const slug = path.split('/').pop()?.replace('.md', '') ?? '';
        if (!slugSet.has(slug)) continue;

        const content = rawContent as string;
        const targets = extractLinks(content);

        for (const target of targets) {
            if (slugSet.has(target) && target !== slug) {
                links.push({ source: slug, target });
            }
        }
    }

    return { nodes, links };
}
