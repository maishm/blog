<script lang="ts">
	import SEO from "$lib/components/SEO.svelte";
	import type { Post } from "$lib/utils/blog";

	interface Props {
		data: { posts: Post[] };
	}

	let { data }: Props = $props();

	const latestPosts = $derived(data.posts.slice(0, 5));

	function formatDate(dateStr: string): string {
		return new Date(dateStr).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	}
</script>

<SEO
	title="Maish — Data Engineer"
	description="Data engineer, builder of pipelines, writer of queries. Welcome to my corner of the internet."
/>

<div class="landing">
	<section class="hero">
		<div class="hero-greeting">Hello, I'm</div>
		<h1 class="hero-name">Maish</h1>
		<p class="hero-role">Data Engineer</p>
		<p class="hero-tagline">
			I build data pipelines, wrangle complex datasets, and write about
			engineering challenges & reflections along the way.
		</p>
		<div class="hero-actions">
			<a href="/writing" class="btn btn-primary">Read my writing</a>
			<a href="/about" class="btn btn-outline">About me</a>
		</div>
	</section>

	{#if latestPosts.length > 0}
		<section class="latest">
			<h2 class="section-title">Latest Writing</h2>
			<div class="post-list">
				{#each latestPosts as post}
					<a href="/writing/{post.slug}" class="post-row">
						<div class="post-info">
							<span class="post-title">{post.title}</span>
							<span class="post-desc">{post.description}</span>
						</div>
						<div class="post-meta">
							<time datetime={post.date}
								>{formatDate(post.date)}</time
							>
							<span class="reading-time">{post.readingTime}</span>
						</div>
					</a>
				{/each}
			</div>
			<a href="/writing" class="view-all">View all posts →</a>
		</section>
	{/if}
</div>

<style>
	.landing {
		max-width: var(--content-max-width);
		margin: 0 auto;
	}

	/* Hero */
	.hero {
		padding: 3rem 0 4rem;
	}

	.hero-greeting {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--accent);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		margin-bottom: 0.4rem;
	}

	.hero-name {
		font-size: 3.5rem;
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.1;
		margin-bottom: 0.4rem;
		background: linear-gradient(
			135deg,
			var(--text-heading) 0%,
			var(--accent) 100%
		);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.hero-role {
		font-size: 1.3rem;
		font-weight: 500;
		color: var(--text-secondary);
		margin-bottom: 1rem;
	}

	.hero-tagline {
		font-size: 1.05rem;
		color: var(--text-secondary);
		line-height: 1.7;
		max-width: 520px;
		margin-bottom: 2rem;
	}

	.hero-actions {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.btn {
		display: inline-flex;
		align-items: center;
		padding: 0.6rem 1.4rem;
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		font-weight: 600;
		text-decoration: none;
		transition: all var(--transition-fast);
	}

	.btn-primary {
		background: var(--accent);
		color: #fff;
	}

	.btn-primary:hover {
		background: var(--accent-hover);
		color: #fff;
		transform: translateY(-1px);
		box-shadow: 0 4px 15px rgba(167, 139, 250, 0.3);
	}

	.btn-outline {
		background: transparent;
		color: var(--text-secondary);
		border: 1px solid var(--border);
	}

	.btn-outline:hover {
		border-color: var(--accent);
		color: var(--accent);
		transform: translateY(-1px);
	}

	/* Latest Writing */
	.latest {
		padding: 2.5rem 0;
		border-top: 1px solid var(--border-subtle);
	}

	.section-title {
		font-size: 1.25rem;
		font-weight: 700;
		margin-bottom: 1.25rem;
		color: var(--text-heading);
	}

	.post-list {
		display: flex;
		flex-direction: column;
	}

	.post-row {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1.5rem;
		padding: 1rem 0.75rem;
		margin: 0 -0.75rem;
		border-radius: var(--radius-sm);
		text-decoration: none;
		color: inherit;
		transition: all var(--transition-fast);
		border-bottom: 1px solid var(--border-subtle);
	}

	.post-row:last-child {
		border-bottom: none;
	}

	.post-row:hover {
		background: var(--bg-surface);
	}

	.post-info {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}

	.post-title {
		font-weight: 600;
		font-size: 1rem;
		color: var(--text-heading);
		transition: color var(--transition-fast);
	}

	.post-row:hover .post-title {
		color: var(--accent);
	}

	.post-desc {
		font-size: 0.85rem;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.post-meta {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.8rem;
		color: var(--text-muted);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.reading-time {
		opacity: 0.7;
	}

	.view-all {
		display: inline-block;
		margin-top: 1rem;
		font-size: 0.9rem;
		font-weight: 500;
		color: var(--accent);
		text-decoration: none;
		transition: color var(--transition-fast);
	}

	.view-all:hover {
		color: var(--accent-hover);
	}

	@media (max-width: 768px) {
		.hero-name {
			font-size: 2.5rem;
		}

		.post-row {
			flex-direction: column;
			gap: 0.4rem;
		}

		.post-desc {
			white-space: normal;
		}
	}
</style>
