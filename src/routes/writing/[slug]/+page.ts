import type { PageLoad } from './$types';
import { error } from '@sveltejs/kit';

export const load: PageLoad = async ({ params }) => {
    const modules = import.meta.glob('/content/writing/*.md');
    const path = `/content/writing/${params.slug}.md`;

    if (!modules[path]) {
        throw error(404, `Post not found: ${params.slug}`);
    }

    const post = await modules[path]() as {
        default: import('svelte').Component;
        metadata: Record<string, unknown>;
    };

    // Load raw content for all posts
    const allRaw = import.meta.glob('/content/writing/*.md', {
        eager: true, query: '?raw', import: 'default'
    });
    const allMeta = import.meta.glob('/content/writing/*.md', { eager: true });

    const currentSlug = params.slug;
    const currentTitle = (post.metadata.title as string) || '';
    const currentRaw = (allRaw[path] as string) || '';

    // Build a slug→title map for published posts
    const slugToTitle: Record<string, string> = {};
    for (const [p, mod] of Object.entries(allMeta)) {
        const meta = (mod as { metadata: Record<string, unknown> }).metadata;
        if (meta?.published !== true) continue;
        const s = p.split('/').pop()?.replace('.md', '') ?? '';
        slugToTitle[s] = (meta.title as string) || s;
    }

    // Outgoing: wikilinks/markdown links FROM this post
    const outgoing: { title: string; slug: string }[] = [];
    const wikiRe = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
    const mdRe = /\[([^\]]+)\]\(\/writing\/([^)]+)\)/g;
    let m;
    const seenOut = new Set<string>();

    while ((m = wikiRe.exec(currentRaw)) !== null) {
        const slug = m[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (slug !== currentSlug && slugToTitle[slug] && !seenOut.has(slug)) {
            seenOut.add(slug);
            outgoing.push({ title: slugToTitle[slug], slug });
        }
    }
    while ((m = mdRe.exec(currentRaw)) !== null) {
        const slug = m[2];
        if (slug !== currentSlug && slugToTitle[slug] && !seenOut.has(slug)) {
            seenOut.add(slug);
            outgoing.push({ title: slugToTitle[slug], slug });
        }
    }

    // Incoming: posts that link TO this post
    const incoming: { title: string; slug: string }[] = [];
    for (const [p, raw] of Object.entries(allRaw)) {
        const otherSlug = p.split('/').pop()?.replace('.md', '') ?? '';
        if (otherSlug === currentSlug || !slugToTitle[otherSlug]) continue;
        const content = raw as string;

        // Check if this post links to currentSlug
        let linksToCurrent = false;

        // 1. Check wikilinks: [[Target]] -> slugify(Target) == currentSlug
        const wikiReLocal = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
        let m;
        while ((m = wikiReLocal.exec(content)) !== null) {
            const linkSlug = m[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            if (linkSlug === currentSlug) {
                linksToCurrent = true;
                break;
            }
        }

        // 2. Check markdown links: [Label](/writing/slug)
        if (!linksToCurrent) {
            const mdReLocal = /\[([^\]]+)\]\(\/writing\/([^)]+)\)/g;
            while ((m = mdReLocal.exec(content)) !== null) {
                if (m[2] === currentSlug) {
                    linksToCurrent = true;
                    break;
                }
            }
        }

        if (linksToCurrent) {
            incoming.push({ title: slugToTitle[otherSlug], slug: otherSlug });
        }
    }

    return {
        content: post.default,
        title: (post.metadata.title as string) || params.slug,
        date: (post.metadata.date as string) || '',
        description: (post.metadata.description as string) || '',
        tags: (post.metadata.tags as string[]) || [],
        coverImage: (post.metadata.coverImage as string) || undefined,
        outgoing,
        incoming
    };
};
