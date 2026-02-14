<script lang="ts">
    import SEO from "$lib/components/SEO.svelte";
    import GraphView from "$lib/components/GraphView.svelte";
    import type { Post, GraphData } from "$lib/utils/blog";
    import { page } from "$app/state";

    interface Props {
        data: { posts: Post[]; graphData: GraphData };
    }

    let { data }: Props = $props();
    let selectedTag = $state<string | null>(null);
    let highlightedSlug = $state<string | null>(null);
    let currentPage = $state(1);
    let searchQuery = $state(page.url.searchParams.get("q") || "");

    const PAGE_SIZE = 15;

    const allTags = $derived(
        [...new Set(data.posts.flatMap((p) => p.tags))].sort(),
    );

    const filteredPosts = $derived.by(() => {
        let posts = data.posts;

        // Search filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            posts = posts.filter(
                (p) =>
                    p.title.toLowerCase().includes(q) ||
                    p.description.toLowerCase().includes(q) ||
                    p.tags.some((t) => t.toLowerCase().includes(q)),
            );
        }

        // Tag filter
        if (selectedTag) {
            posts = posts.filter((p) => p.tags.includes(selectedTag!));
        }

        return posts;
    });

    const totalPages = $derived(Math.ceil(filteredPosts.length / PAGE_SIZE));

    const paginatedPosts = $derived(
        filteredPosts.slice(
            (currentPage - 1) * PAGE_SIZE,
            currentPage * PAGE_SIZE,
        ),
    );

    function formatDate(dateStr: string): string {
        return new Date(dateStr).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }

    function toggleTag(tag: string) {
        if (selectedTag === tag) {
            selectedTag = null;
        } else {
            selectedTag = tag;
        }
        currentPage = 1;
    }

    function onSearchInput(e: Event) {
        searchQuery = (e.target as HTMLInputElement).value;
        currentPage = 1;
    }

    function clearSearch() {
        searchQuery = "";
        currentPage = 1;
    }

    function goToPage(page: number) {
        currentPage = Math.max(1, Math.min(page, totalPages));
        document
            .querySelector(".page-header")
            ?.scrollIntoView({ behavior: "smooth" });
    }
</script>

<SEO
    title="Writing"
    description="Technical writings on data engineering, pipelines, SQL, and reflections."
/>

<div class="writing-layout">
    <div class="writing-main">
        <header class="page-header">
            <h1>Writing</h1>
            <p class="page-subtitle">
                Technical deep-dives, engineering reflections, and lessons
                learned.
            </p>
        </header>

        <div class="search-bar">
            <svg
                class="search-icon"
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            >
                <circle cx="11" cy="11" r="8" /><line
                    x1="21"
                    y1="21"
                    x2="16.65"
                    y2="16.65"
                />
            </svg>
            <input
                type="text"
                class="search-input"
                placeholder="Search posts..."
                value={searchQuery}
                oninput={onSearchInput}
            />
            {#if searchQuery}
                <button
                    class="search-clear"
                    onclick={clearSearch}
                    aria-label="Clear search">✕</button
                >
            {/if}
        </div>

        {#if allTags.length > 0}
            <div class="tag-filters">
                <button
                    class="tag-pill"
                    class:active={selectedTag === null}
                    onclick={() => {
                        selectedTag = null;
                        currentPage = 1;
                    }}
                >
                    all
                </button>
                {#each allTags as tag}
                    <button
                        class="tag-pill"
                        class:active={selectedTag === tag}
                        onclick={() => toggleTag(tag)}
                    >
                        {tag}
                    </button>
                {/each}
            </div>
        {/if}

        <div class="results-info">
            <span
                >{filteredPosts.length} post{filteredPosts.length !== 1
                    ? "s"
                    : ""}</span
            >
            {#if totalPages > 1}
                <span class="dot">·</span>
                <span>Page {currentPage} of {totalPages}</span>
            {/if}
        </div>

        <div class="posts-list">
            {#each paginatedPosts as post}
                <a
                    href="/writing/{post.slug}"
                    class="post-row"
                    class:highlighted={highlightedSlug === post.slug}
                    onmouseenter={() => (highlightedSlug = post.slug)}
                    onmouseleave={() => (highlightedSlug = null)}
                >
                    <div class="post-info">
                        <h2 class="post-title">{post.title}</h2>
                        <p class="post-desc">{post.description}</p>
                    </div>
                    <div class="post-meta">
                        <time datetime={post.date}>{formatDate(post.date)}</time
                        >
                        <span class="dot">·</span>
                        <span>{post.readingTime}</span>
                        {#if post.tags.length > 0}
                            <span class="dot">·</span>
                            <span class="post-tags">{post.tags.join(", ")}</span
                            >
                        {/if}
                    </div>
                </a>
            {:else}
                <div class="empty">
                    <p>
                        No posts found{selectedTag
                            ? ` tagged "${selectedTag}"`
                            : ""}.
                    </p>
                </div>
            {/each}
        </div>

        {#if totalPages > 1}
            <nav class="pagination" aria-label="Pagination">
                <button
                    class="page-btn"
                    disabled={currentPage === 1}
                    onclick={() => goToPage(currentPage - 1)}
                >
                    ← Prev
                </button>

                <div class="page-numbers">
                    {#each Array.from({ length: totalPages }, (_, i) => i + 1) as page}
                        {#if page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)}
                            <button
                                class="page-num"
                                class:active={page === currentPage}
                                onclick={() => goToPage(page)}
                            >
                                {page}
                            </button>
                        {:else if page === currentPage - 2 || page === currentPage + 2}
                            <span class="page-ellipsis">…</span>
                        {/if}
                    {/each}
                </div>

                <button
                    class="page-btn"
                    disabled={currentPage === totalPages}
                    onclick={() => goToPage(currentPage + 1)}
                >
                    Next →
                </button>
            </nav>
        {/if}
    </div>

    <aside class="writing-sidebar">
        <div class="graph-sticky">
            <GraphView
                data={data.graphData}
                height={320}
                {highlightedSlug}
                onhover={(slug) => (highlightedSlug = slug)}
            />
        </div>
    </aside>
</div>

<style>
    .writing-layout {
        display: flex;
        gap: 2rem;
        max-width: 1100px;
        margin: 0 auto;
    }

    .writing-main {
        flex: 1;
        min-width: 0;
        max-width: var(--content-max-width);
    }

    .writing-sidebar {
        width: 300px;
        flex-shrink: 0;
    }

    .graph-sticky {
        position: sticky;
        top: 80px;
    }

    /* Header */
    .page-header {
        margin-bottom: 1.5rem;
    }

    .page-header h1 {
        font-size: 2.25rem;
        font-weight: 800;
        letter-spacing: -0.03em;
        margin-bottom: 0.4rem;
    }

    .page-subtitle {
        font-size: 1.05rem;
        color: var(--text-secondary);
    }

    /* Search */
    .search-bar {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        position: relative;
        margin-bottom: 1rem;
    }

    .search-icon {
        position: absolute;
        left: 0.75rem;
        color: var(--text-muted);
        pointer-events: none;
    }

    .search-input {
        width: 100%;
        padding: 0.55rem 0.75rem 0.55rem 2.2rem;
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        background: var(--bg-surface);
        color: var(--text-primary);
        font-size: 0.88rem;
        font-family: inherit;
        outline: none;
        transition: border-color var(--transition-fast);
    }

    .search-input::placeholder {
        color: var(--text-muted);
    }

    .search-input:focus {
        border-color: var(--accent);
    }

    .search-clear {
        position: absolute;
        right: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        border: none;
        border-radius: 50%;
        background: var(--border);
        color: var(--text-muted);
        font-size: 0.7rem;
        cursor: pointer;
        transition: all var(--transition-fast);
    }

    .search-clear:hover {
        background: var(--accent);
        color: #fff;
    }

    /* Tag Filters */
    .tag-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin-bottom: 1rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid var(--border-subtle);
    }

    .tag-pill {
        padding: 0.25rem 0.7rem;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: transparent;
        color: var(--text-muted);
        font-size: 0.78rem;
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition-fast);
        font-family: inherit;
    }

    .tag-pill:hover {
        border-color: var(--accent);
        color: var(--accent);
    }

    .tag-pill.active {
        background: var(--accent);
        color: #fff;
        border-color: var(--accent);
    }

    /* Results Info */
    .results-info {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        margin-bottom: 0.75rem;
        font-size: 0.8rem;
        color: var(--text-muted);
    }

    /* Post Rows */
    .posts-list {
        display: flex;
        flex-direction: column;
    }

    .post-row {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        padding: 1rem 0.75rem;
        margin: 0 -0.75rem;
        border-radius: var(--radius-sm);
        text-decoration: none;
        color: inherit;
        transition: all var(--transition-fast);
        border-bottom: 1px solid var(--border-subtle);
        border-left: 2px solid transparent;
    }

    .post-row:last-child {
        border-bottom: none;
    }

    .post-row:hover,
    .post-row.highlighted {
        background: var(--bg-surface);
        border-left-color: var(--accent);
    }

    .post-title {
        font-size: 1.05rem;
        font-weight: 600;
        color: var(--text-heading);
        transition: color var(--transition-fast);
        margin: 0;
    }

    .post-row:hover .post-title,
    .post-row.highlighted .post-title {
        color: var(--accent);
    }

    .post-desc {
        font-size: 0.88rem;
        color: var(--text-secondary);
        line-height: 1.5;
        margin: 0;
    }

    .post-meta {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.76rem;
        color: var(--text-muted);
    }

    .dot {
        opacity: 0.4;
    }

    .post-tags {
        opacity: 0.7;
    }

    .empty {
        padding: 3rem;
        text-align: center;
        color: var(--text-muted);
    }

    /* Pagination */
    .pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        margin-top: 2rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--border-subtle);
    }

    .page-btn {
        padding: 0.45rem 1rem;
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        background: transparent;
        color: var(--text-secondary);
        font-size: 0.85rem;
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition-fast);
        font-family: inherit;
    }

    .page-btn:hover:not(:disabled) {
        border-color: var(--accent);
        color: var(--accent);
    }

    .page-btn:disabled {
        opacity: 0.3;
        cursor: not-allowed;
    }

    .page-numbers {
        display: flex;
        align-items: center;
        gap: 0.25rem;
    }

    .page-num {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border: 1px solid transparent;
        border-radius: var(--radius-sm);
        background: transparent;
        color: var(--text-secondary);
        font-size: 0.85rem;
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition-fast);
        font-family: inherit;
    }

    .page-num:hover {
        background: var(--bg-surface);
        color: var(--text-primary);
    }

    .page-num.active {
        background: var(--accent);
        color: #fff;
        border-color: var(--accent);
    }

    .page-ellipsis {
        color: var(--text-muted);
        font-size: 0.85rem;
        width: 24px;
        text-align: center;
    }

    @media (max-width: 900px) {
        .writing-layout {
            flex-direction: column-reverse;
        }

        .writing-sidebar {
            width: 100%;
        }

        .graph-sticky {
            position: static;
        }
    }
</style>
