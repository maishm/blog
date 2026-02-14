<script lang="ts">
	interface Props {
		title?: string;
		description?: string;
		url?: string;
		image?: string;
	}

	let {
		title = "Maish — Data Engineer",
		description = "Personal blog and portfolio of a data engineer. Technical writings on data pipelines, engineering, and reflections.",
		url = "",
		image = "",
	}: Props = $props();

	const fullTitle = $derived(
		title.includes("Maish") ? title : `${title} — Maish`,
	);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	{#if url}<meta property="og:url" content={url} />{/if}
	{#if image}<meta property="og:image" content={image} />{/if}
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	{#if image}<meta name="twitter:image" content={image} />{/if}
</svelte:head>
