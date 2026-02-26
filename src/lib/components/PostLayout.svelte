<script lang="ts">
	import { onMount } from "svelte";
	import SEO from "./SEO.svelte";

	interface LinkItem {
		title: string;
		slug: string;
	}

	interface Props {
		title?: string;
		date?: string;
		description?: string;
		tags?: string[];
		children?: import("svelte").Snippet;
		incoming?: LinkItem[];
		outgoing?: LinkItem[];
		coverImage?: string;
	}

	let {
		title = "",
		date = "",
		description = "",
		tags = [],
		children,
		incoming = [],
		outgoing = [],
		coverImage,
	}: Props = $props();

	interface TocItem {
		id: string;
		text: string;
		level: number;
	}

	let tocItems = $state<TocItem[]>([]);
	let activeId = $state("");
	let readingTime = $state("");

	function formatDate(dateStr: string): string {
		if (!dateStr) return "";
		return new Date(dateStr).toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	}

	function goBack() {
		if (window.history.length > 1) {
			window.history.back();
		} else {
			window.location.href = "/writing";
		}
	}

	onMount(() => {
		// Compute reading time from rendered prose
		const prose = document.querySelector(".prose");
		if (prose) {
			const text = prose.textContent || "";
			const words = text.trim().split(/\s+/).length;
			const mins = Math.max(1, Math.ceil(words / 200));
			readingTime = `${mins} min read`;
		}

		// Extract headings for ToC
		if (!prose) return;
		const headings = prose.querySelectorAll("h2, h3");
		const items: TocItem[] = [];

		headings.forEach((h, i) => {
			if (!h.id) {
				h.id =
					h.textContent
						?.toLowerCase()
						.replace(/[^a-z0-9]+/g, "-")
						.replace(/^-|-$/g, "") || `heading-${i}`;
			}
			items.push({
				id: h.id,
				text: h.textContent || "",
				level: parseInt(h.tagName[1]),
			});
		});

		tocItems = items;

		// Track active heading
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						activeId = entry.target.id;
					}
				}
			},
			{ rootMargin: "-80px 0px -60% 0px", threshold: 0 },
		);

		headings.forEach((h) => observer.observe(h));
		return () => observer.disconnect();
	});
</script>

<SEO {title} {description} />

<div class="post-layout">
	<article class="post-article">
		<!-- Back button — true browser back -->
		<button class="back-btn" onclick={goBack} type="button">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="16"
				height="16"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<line x1="19" y1="12" x2="5" y2="12" />
				<polyline points="12 19 5 12 12 5" />
			</svg>
			Back
		</button>

		<header class="post-header">
			<div class="post-meta">
				{#if date}
					<time datetime={date}>{formatDate(date)}</time>
				{/if}
				{#if readingTime}
					<span class="meta-dot">·</span>
					<span>{readingTime}</span>
				{/if}
			</div>
			<h1>{title}</h1>
			{#if description}
				<p class="post-description">{description}</p>
			{/if}
			{#if tags.length > 0}
				<div class="post-tags">
					{#each tags as tag}
						<span class="tag">{tag}</span>
					{/each}
				</div>
			{/if}
		</header>

		{#if coverImage}
			<div class="cover-image-container">
				<img src={coverImage} alt={title} class="cover-image" />
			</div>
		{/if}

		<div class="prose">
			{@render children?.()}
		</div>

		{#if incoming.length > 0 || outgoing.length > 0}
			<div class="links-section">
				{#if incoming.length > 0}
					<div class="link-row">
						<span class="link-label">Linked from:</span>
						{#each incoming as link, i}
							<a href="/writing/{link.slug}">{link.title}</a
							>{#if i < incoming.length - 1}<span class="sep"
									>,</span
								>{/if}
						{/each}
					</div>
				{/if}
				{#if outgoing.length > 0}
					<div class="link-row">
						<span class="link-label">Linked to:</span>
						{#each outgoing as link, i}
							<a href="/writing/{link.slug}">{link.title}</a
							>{#if i < outgoing.length - 1}<span class="sep"
									>,</span
								>{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</article>

	<!-- Table of Contents sidebar -->
	{#if tocItems.length > 0}
		<aside class="toc-sidebar">
			<nav class="toc-nav">
				<div class="toc-title">On this page</div>
				<ul class="toc-list">
					{#each tocItems as item}
						<li
							class="toc-item"
							class:h3={item.level === 3}
							class:active={activeId === item.id}
						>
							<a href="#{item.id}" class="toc-link">{item.text}</a
							>
						</li>
					{/each}
				</ul>
			</nav>
		</aside>
	{/if}
</div>

<style>
	.post-layout {
		display: flex;
		gap: 2rem;
		max-width: 1100px;
		margin: 0 auto;
	}

	/* Article */
	.post-article {
		flex: 1;
		min-width: 0;
		max-width: var(--content-max-width);
	}

	/* Back button */
	.back-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--text-muted);
		font-size: 0.85rem;
		font-weight: 500;
		font-family: inherit;
		background: none;
		border: none;
		cursor: pointer;
		padding: 0;
		margin-bottom: 1.5rem;
		transition: color var(--transition-fast);
	}

	.back-btn:hover {
		color: var(--accent);
	}

	.post-header {
		margin-bottom: 2.5rem;
		padding-bottom: 2rem;
		border-bottom: 1px solid var(--border-subtle);
	}

	.post-header h1 {
		font-size: 2.25rem;
		font-weight: 700;
		line-height: 1.2;
		letter-spacing: -0.03em;
		margin-bottom: 0.75rem;
		color: var(--text-heading);
	}

	.post-meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
		font-size: 0.875rem;
		color: var(--text-muted);
	}

	.meta-dot {
		opacity: 0.4;
	}

	.post-description {
		font-size: 1.15rem;
		color: var(--text-secondary);
		line-height: 1.6;
		margin-bottom: 1rem;
	}

	.post-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.cover-image-container {
		margin-bottom: 2rem;
	}

	.cover-image {
		width: 100%;
		height: auto;
		border-radius: var(--radius-md);
		max-height: 450px;
		object-fit: cover;
		display: block;
	}

	.tag {
		display: inline-block;
		padding: 0.2rem 0.65rem;
		background: var(--accent-dim);
		color: var(--accent);
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 500;
	}

	/* Links Section */
	.links-section {
		margin-top: 2.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--border-subtle);
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.link-row {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0.3rem;
		font-size: 0.88rem;
	}

	.link-label {
		color: var(--text-muted);
		font-weight: 500;
		margin-right: 0.15rem;
	}

	.link-row a {
		color: var(--accent);
		text-decoration: none;
	}

	.link-row a:hover {
		text-decoration: underline;
	}

	.sep {
		color: var(--text-muted);
	}

	/* Table of Contents */
	.toc-sidebar {
		width: 220px;
		flex-shrink: 0;
	}

	.toc-nav {
		position: sticky;
		top: 80px;
		max-height: calc(100vh - 120px);
		overflow-y: auto;
	}

	.toc-title {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		margin-bottom: 0.6rem;
		padding-left: 0.75rem;
	}

	.toc-list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.toc-item {
		border-left: 2px solid transparent;
	}

	.toc-item.active {
		border-left-color: var(--accent);
	}

	.toc-item.h3 {
		padding-left: 0.6rem;
	}

	.toc-link {
		display: block;
		padding: 0.3rem 0.75rem;
		font-size: 0.78rem;
		color: var(--text-muted);
		text-decoration: none;
		line-height: 1.4;
		transition: color var(--transition-fast);
	}

	.toc-item.active .toc-link {
		color: var(--accent);
		font-weight: 500;
	}

	.toc-link:hover {
		color: var(--text-primary);
	}

	@media (max-width: 900px) {
		.toc-sidebar {
			display: none;
		}
	}
</style>
