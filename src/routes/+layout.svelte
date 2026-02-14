<script lang="ts">
	import "../app.css";
	import ThemeToggle from "$lib/components/ThemeToggle.svelte";
	import { page } from "$app/state";
	import { goto } from "$app/navigation";

	let { children } = $props();
	let mobileMenuOpen = $state(false);
	let navSearchQuery = $state("");

	const navLinks = [
		{ href: "/writing", label: "Writing" },
		{ href: "/about", label: "About" },
	];

	function isActive(href: string): boolean {
		if (href === "/") return page.url.pathname === "/";
		return page.url.pathname.startsWith(href);
	}

	function handleSearch(e: KeyboardEvent) {
		if (e.key === "Enter" && navSearchQuery.trim()) {
			goto(`/writing?q=${encodeURIComponent(navSearchQuery.trim())}`);
		}
	}
</script>

<div class="app">
	<header class="topbar">
		<div class="topbar-inner">
			<a href="/" class="site-brand">
				<span class="brand-icon">◉</span>
				<span class="brand-name">Maish</span>
			</a>

			<nav class="nav-desktop">
				{#each navLinks as link}
					<a
						href={link.href}
						class="nav-link"
						class:active={isActive(link.href)}
					>
						{link.label}
					</a>
				{/each}
				<div class="nav-search">
					<svg
						class="nav-search-icon"
						xmlns="http://www.w3.org/2000/svg"
						width="13"
						height="13"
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
						class="nav-search-input"
						placeholder="Search..."
						bind:value={navSearchQuery}
						onkeydown={handleSearch}
					/>
				</div>
				<ThemeToggle />
			</nav>

			<button
				class="hamburger"
				onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
				aria-label="Toggle navigation"
				class:open={mobileMenuOpen}
			>
				<span></span>
				<span></span>
				<span></span>
			</button>
		</div>

		{#if mobileMenuOpen}
			<nav class="nav-mobile">
				{#each navLinks as link}
					<a
						href={link.href}
						class="nav-link-mobile"
						class:active={isActive(link.href)}
						onclick={() => (mobileMenuOpen = false)}
					>
						{link.label}
					</a>
				{/each}
				<div class="mobile-theme">
					<ThemeToggle />
				</div>
			</nav>
		{/if}
	</header>

	<main class="main">
		{@render children()}
	</main>

	<footer class="site-footer">
		<div class="footer-inner">
			<span class="footer-text">© {new Date().getFullYear()} Maish</span>
			<div class="footer-links">
				<a
					href="https://github.com"
					target="_blank"
					rel="noopener noreferrer">GitHub</a
				>
				<a
					href="https://linkedin.com"
					target="_blank"
					rel="noopener noreferrer">LinkedIn</a
				>
			</div>
		</div>
	</footer>
</div>

<style>
	.app {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	/* ===== Top Bar ===== */
	.topbar {
		position: sticky;
		top: 0;
		z-index: 100;
		border-bottom: 1px solid var(--border-subtle);
		backdrop-filter: blur(12px);
		background: rgba(26, 29, 35, 0.88);
	}

	:global([data-theme="light"]) .topbar {
		background: rgba(246, 247, 249, 0.88);
	}

	.topbar-inner {
		max-width: 1100px;
		margin: 0 auto;
		padding: 0 2rem;
		height: 60px;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.site-brand {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		text-decoration: none;
		color: var(--text-heading);
		transition: color var(--transition-fast);
	}

	.site-brand:hover {
		color: var(--accent);
	}

	.brand-icon {
		font-size: 1.4rem;
		color: var(--accent);
	}

	.brand-name {
		font-size: 1.15rem;
		font-weight: 700;
		letter-spacing: -0.03em;
	}

	.nav-desktop {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.nav-link {
		padding: 0.45rem 0.85rem;
		border-radius: var(--radius-sm);
		color: var(--text-secondary);
		font-size: 0.9rem;
		font-weight: 500;
		text-decoration: none;
		transition: all var(--transition-fast);
	}

	.nav-link:hover {
		color: var(--text-primary);
		background: var(--bg-surface);
	}

	.nav-link.active {
		color: var(--accent);
		background: var(--accent-dim);
	}

	/* Nav Search */
	.nav-search {
		position: relative;
		display: flex;
		align-items: center;
		margin-left: 0.5rem;
	}

	.nav-search-icon {
		position: absolute;
		left: 0.5rem;
		color: var(--text-muted);
		pointer-events: none;
	}

	.nav-search-input {
		width: 140px;
		padding: 0.3rem 0.5rem 0.3rem 1.7rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--bg-surface);
		color: var(--text-primary);
		font-size: 0.78rem;
		font-family: inherit;
		outline: none;
		transition: all var(--transition-fast);
	}

	.nav-search-input::placeholder {
		color: var(--text-muted);
	}

	.nav-search-input:focus {
		border-color: var(--accent);
		width: 200px;
	}

	/* ===== Hamburger ===== */
	.hamburger {
		display: none;
		flex-direction: column;
		gap: 5px;
		background: none;
		border: none;
		cursor: pointer;
		padding: 4px;
	}

	.hamburger span {
		display: block;
		width: 22px;
		height: 2px;
		background: var(--text-secondary);
		border-radius: 1px;
		transition: all var(--transition-fast);
	}

	.hamburger.open span:nth-child(1) {
		transform: rotate(45deg) translate(5px, 5px);
	}
	.hamburger.open span:nth-child(2) {
		opacity: 0;
	}
	.hamburger.open span:nth-child(3) {
		transform: rotate(-45deg) translate(5px, -5px);
	}

	/* ===== Mobile Nav ===== */
	.nav-mobile {
		display: none;
		flex-direction: column;
		padding: 0.5rem 2rem 1rem;
		border-top: 1px solid var(--border-subtle);
	}

	.nav-link-mobile {
		display: block;
		padding: 0.6rem 0;
		color: var(--text-secondary);
		font-size: 0.95rem;
		font-weight: 500;
		text-decoration: none;
		border-bottom: 1px solid var(--border-subtle);
		transition: color var(--transition-fast);
	}

	.nav-link-mobile:hover,
	.nav-link-mobile.active {
		color: var(--accent);
	}

	.mobile-theme {
		padding-top: 0.75rem;
	}

	/* ===== Main ===== */
	.main {
		flex: 1;
		max-width: 1100px;
		width: 100%;
		margin: 0 auto;
		padding: 2.5rem 2rem;
		animation: fadeIn 0.3s ease;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/* ===== Footer ===== */
	.site-footer {
		border-top: 1px solid var(--border-subtle);
		padding: 1.5rem 2rem;
	}

	.footer-inner {
		max-width: 1100px;
		margin: 0 auto;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.footer-text {
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.footer-links {
		display: flex;
		gap: 1rem;
	}

	.footer-links a {
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color var(--transition-fast);
	}

	.footer-links a:hover {
		color: var(--accent);
	}

	@media (max-width: 768px) {
		.nav-desktop {
			display: none;
		}

		.hamburger {
			display: flex;
		}

		.nav-mobile {
			display: flex;
		}

		.main {
			padding: 1.5rem 1.25rem;
		}

		.topbar-inner {
			padding: 0 1.25rem;
		}
	}
</style>
