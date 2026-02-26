<script lang="ts">
    import type { Component } from "svelte";

    interface LinkItem {
        title: string;
        slug: string;
    }

    interface Props {
        data: {
            content: Component;
            title: string;
            date: string;
            description: string;
            tags: string[];
            outgoing: LinkItem[];
            incoming: LinkItem[];
        };
    }

    let { data }: Props = $props();
</script>

<data.content
    incoming={data.incoming}
    outgoing={data.outgoing}
    coverImage={data.coverImage}
/>
