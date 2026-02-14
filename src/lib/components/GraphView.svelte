<script lang="ts">
    import { onMount } from "svelte";
    import { goto } from "$app/navigation";
    import * as d3 from "d3";
    import type { GraphData } from "$lib/utils/blog";

    interface Props {
        data: GraphData;
        height?: number;
        highlightedSlug?: string | null;
        onhover?: (slug: string | null) => void;
    }

    let {
        data,
        height = 350,
        highlightedSlug = null,
        onhover,
    }: Props = $props();

    let wrapper: HTMLDivElement;
    let canvasEl: HTMLCanvasElement;
    let isFullscreen = $state(false);

    type SimNode = d3.SimulationNodeDatum & {
        id: string;
        title: string;
        slug: string;
        tags: string[];
        x: number;
        y: number;
        fx?: number | null;
        fy?: number | null;
    };
    type SimLink = d3.SimulationLinkDatum<SimNode> & {
        source: SimNode;
        target: SimNode;
    };

    let nodes: SimNode[] = [];
    let links: SimLink[] = [];
    let simulation: d3.Simulation<SimNode, SimLink> | null = null;
    let hoveredNode: SimNode | null = null;
    let ctx: CanvasRenderingContext2D | null = null;
    let canvasW = 0;
    let canvasH = 0;
    let ready = false;

    let offsetX = 0;
    let offsetY = 0;
    let panAnimId: number | null = null;

    function findNode(slug: string): SimNode | undefined {
        return nodes.find((n) => n.slug === slug);
    }

    function stopPanAnim() {
        if (panAnimId !== null) {
            cancelAnimationFrame(panAnimId);
            panAnimId = null;
        }
    }

    // Ease-in-out cubic
    function easeInOutCubic(t: number): number {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function smoothPan(tx: number, ty: number, duration: number) {
        stopPanAnim();
        const sx = offsetX,
            sy = offsetY;
        const t0 = performance.now();

        function frame(now: number) {
            const p = Math.min((now - t0) / duration, 1);
            const e = easeInOutCubic(p);
            offsetX = sx + (tx - sx) * e;
            offsetY = sy + (ty - sy) * e;
            draw();
            if (p < 1) panAnimId = requestAnimationFrame(frame);
            else panAnimId = null;
        }
        panAnimId = requestAnimationFrame(frame);
    }

    function refocusOn(slug: string) {
        const node = findNode(slug);
        if (!node || !canvasW) {
            draw();
            return;
        }

        const tx = canvasW / 2 - node.x;
        const ty = canvasH / 2 - node.y;

        // If already reasonably centered, just redraw
        const sx = node.x + offsetX,
            sy = node.y + offsetY;
        const pad = Math.min(canvasW, canvasH) * 0.3;
        if (sx > pad && sx < canvasW - pad && sy > pad && sy < canvasH - pad) {
            draw();
            return;
        }

        smoothPan(tx, ty, 800);
    }

    // Watch highlightedSlug changes
    let prevSlug: string | null = null;
    $effect(() => {
        const slug = highlightedSlug;
        if (slug === prevSlug || !ready) return;
        prevSlug = slug;

        if (slug) {
            refocusOn(slug);
        } else {
            // Reset pan
            if (Math.abs(offsetX) > 1 || Math.abs(offsetY) > 1) {
                smoothPan(0, 0, 500);
            } else {
                offsetX = 0;
                offsetY = 0;
                draw();
            }
        }
    });

    function draw() {
        if (!ctx || !canvasW) return;

        const cs = getComputedStyle(document.documentElement);
        const accent = cs.getPropertyValue("--accent").trim() || "#a78bfa";
        const textCol =
            cs.getPropertyValue("--text-secondary").trim() || "#a6adc8";
        const muted = cs.getPropertyValue("--text-muted").trim() || "#6c7086";
        const border = cs.getPropertyValue("--border").trim() || "#383860";
        const dim = cs.getPropertyValue("--border-subtle").trim() || "#2a2a48";

        const active = highlightedSlug || (hoveredNode?.slug ?? null);

        const conn = new Set<string>();
        if (active) {
            conn.add(active);
            for (const l of links) {
                if (l.source.slug === active) conn.add(l.target.slug);
                if (l.target.slug === active) conn.add(l.source.slug);
            }
        }

        ctx.clearRect(0, 0, canvasW, canvasH);
        ctx.save();
        ctx.translate(offsetX, offsetY);

        for (const l of links) {
            const hi =
                active &&
                (l.source.slug === active || l.target.slug === active);
            ctx.strokeStyle = hi ? accent : border;
            ctx.lineWidth = hi ? 1.5 : 0.5;
            ctx.globalAlpha = hi ? 0.7 : active ? 0.15 : 0.18;
            ctx.beginPath();
            ctx.moveTo(l.source.x, l.source.y);
            ctx.lineTo(l.target.x, l.target.y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        const fs = isFullscreen ? 11 : 9;
        for (const n of nodes) {
            const act = n.slug === active;
            const con = conn.has(n.slug);
            const dimmed = active && !con;
            const r = act ? 7 : con ? 5.5 : 3;

            if (act) {
                ctx.shadowColor = accent;
                ctx.shadowBlur = 14;
            }

            ctx.beginPath();
            ctx.arc(n.x, n.y, r, 0, 2 * Math.PI);
            ctx.fillStyle = act || con ? accent : dimmed ? dim : textCol;
            ctx.globalAlpha = dimmed ? 0.4 : 1;
            ctx.fill();
            ctx.shadowColor = "transparent";
            ctx.shadowBlur = 0;

            if (act || con || (!active && nodes.length <= 12)) {
                ctx.fillStyle = act || con ? accent : muted;
                ctx.globalAlpha = dimmed ? 0.25 : 0.85;
                ctx.font = `${act ? "600" : "400"} ${fs}px Inter, sans-serif`;
                ctx.textAlign = "center";
                const lbl =
                    n.title.length > 22 ? n.title.slice(0, 20) + "…" : n.title;
                ctx.fillText(lbl, n.x, n.y + r + fs + 2);
            }
        }
        ctx.globalAlpha = 1;
        ctx.restore();
    }

    function screenToWorld(sx: number, sy: number) {
        return { x: sx - offsetX, y: sy - offsetY };
    }

    function resizeCanvas() {
        if (!wrapper || !canvasEl) return;
        const rect = wrapper.getBoundingClientRect();
        const w = rect.width;
        const h = isFullscreen ? rect.height : height;
        if (w < 1 || h < 1) return;

        const dpr = window.devicePixelRatio || 1;
        canvasW = w;
        canvasH = h;
        canvasEl.width = w * dpr;
        canvasEl.height = h * dpr;
        canvasEl.style.width = `${w}px`;
        canvasEl.style.height = `${h}px`;
        ctx = canvasEl.getContext("2d")!;
        ctx.scale(dpr, dpr);

        simulation?.force("center", d3.forceCenter(w / 2, h / 2));
        simulation?.alpha(0.3).restart();
    }

    onMount(() => {
        if (data.nodes.length === 0 || !canvasEl || !wrapper) return;

        const rect = wrapper.getBoundingClientRect();
        const w = rect.width;
        const h = height;
        const dpr = window.devicePixelRatio || 1;
        canvasW = w;
        canvasH = h;
        canvasEl.width = w * dpr;
        canvasEl.height = h * dpr;
        canvasEl.style.width = `${w}px`;
        canvasEl.style.height = `${h}px`;
        ctx = canvasEl.getContext("2d")!;
        ctx.scale(dpr, dpr);

        const simNodes: SimNode[] = data.nodes.map((n) => ({
            ...n,
            x: w / 2 + (Math.random() - 0.5) * Math.min(w, 400),
            y: h / 2 + (Math.random() - 0.5) * Math.min(h, 300),
        }));
        nodes = simNodes;
        links = data.links.map((l) => ({
            source: l.source,
            target: l.target,
        })) as unknown[] as SimLink[];

        const charge =
            nodes.length > 50 ? -80 : nodes.length > 20 ? -120 : -180;
        const dist = nodes.length > 50 ? 50 : 70;

        simulation = d3
            .forceSimulation(nodes)
            .force(
                "link",
                d3
                    .forceLink(links)
                    .id((d) => (d as SimNode).id)
                    .distance(dist),
            )
            .force("charge", d3.forceManyBody().strength(charge))
            .force("center", d3.forceCenter(w / 2, h / 2))
            .force(
                "collision",
                d3.forceCollide().radius(nodes.length > 50 ? 8 : 15),
            )
            .on("tick", draw);

        canvasEl.addEventListener("mousemove", (e) => {
            const r = canvasEl.getBoundingClientRect();
            const { x: wx, y: wy } = screenToWorld(
                e.clientX - r.left,
                e.clientY - r.top,
            );
            hoveredNode = null;
            for (const n of nodes) {
                if ((wx - n.x) ** 2 + (wy - n.y) ** 2 < 256) {
                    hoveredNode = n;
                    break;
                }
            }
            canvasEl.style.cursor = hoveredNode ? "pointer" : "default";
            // Only emit hover, don't trigger refocus from graph hover
            onhover?.(hoveredNode?.slug ?? null);
            // Just redraw for highlighting, no panning
            const prevHighlight = highlightedSlug;
            draw();
        });

        canvasEl.addEventListener("mouseleave", () => {
            hoveredNode = null;
            onhover?.(null);
            draw();
        });

        canvasEl.addEventListener("click", () => {
            if (hoveredNode) goto(`/writing/${hoveredNode.slug}`);
        });

        function dragSubject(event: { x: number; y: number }) {
            const { x: wx, y: wy } = screenToWorld(event.x, event.y);
            for (const n of nodes) {
                if ((wx - n.x) ** 2 + (wy - n.y) ** 2 < 324) return n;
            }
            return null;
        }

        d3.select(canvasEl).call(
            d3
                .drag<HTMLCanvasElement, unknown>()
                .subject(dragSubject)
                .on("start", (e) => {
                    if (!e.active) simulation?.alphaTarget(0.3).restart();
                    e.subject.fx = e.subject.x;
                    e.subject.fy = e.subject.y;
                })
                .on("drag", (e) => {
                    e.subject.fx = e.x - offsetX;
                    e.subject.fy = e.y - offsetY;
                })
                .on("end", (e) => {
                    if (!e.active) simulation?.alphaTarget(0);
                    e.subject.fx = null;
                    e.subject.fy = null;
                }),
        );

        ready = true;

        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape" && isFullscreen) toggleFullscreen();
        }
        window.addEventListener("keydown", onKey);

        return () => {
            stopPanAnim();
            simulation?.stop();
            window.removeEventListener("keydown", onKey);
        };
    });

    function toggleFullscreen() {
        isFullscreen = !isFullscreen;
        // Resize after CSS transition applies (next frame)
        requestAnimationFrame(() => requestAnimationFrame(resizeCanvas));
    }
</script>

<div class="graph-wrapper" class:fullscreen={isFullscreen}>
    {#if isFullscreen}
        <div class="fs-bar">
            <h2>Graph View</h2>
            <div class="fs-stats">
                <span>{data.nodes.length} posts</span>
                <span class="dot">·</span>
                <span>{data.links.length} connections</span>
            </div>
            <button
                class="fs-close"
                onclick={toggleFullscreen}
                aria-label="Exit fullscreen"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <line x1="18" y1="6" x2="6" y2="18" /><line
                        x1="6"
                        y1="6"
                        x2="18"
                        y2="18"
                    />
                </svg>
                ✕ Exit Fullscreen
            </button>
        </div>
    {:else}
        <div class="widget-bar">
            <span class="graph-label">Graph View</span>
            <button
                class="expand-btn"
                onclick={toggleFullscreen}
                aria-label="Fullscreen"
                title="Fullscreen"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <polyline points="15 3 21 3 21 9" /><polyline
                        points="9 21 3 21 3 15"
                    />
                    <line x1="21" y1="3" x2="14" y2="10" /><line
                        x1="3"
                        y1="21"
                        x2="10"
                        y2="14"
                    />
                </svg>
            </button>
        </div>
    {/if}

    <div class="canvas-area" bind:this={wrapper}>
        {#if data.nodes.length === 0}
            <div class="graph-empty">
                <p>
                    Add <code>[[wikilinks]]</code> between posts to see connections.
                </p>
            </div>
        {:else}
            <canvas bind:this={canvasEl}></canvas>
        {/if}

        {#if isFullscreen}
            <button
                class="float-close"
                onclick={toggleFullscreen}
                aria-label="Exit fullscreen"
                title="Exit fullscreen"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <polyline points="4 14 10 14 10 20" /><polyline
                        points="20 10 14 10 14 4"
                    />
                    <line x1="14" y1="10" x2="21" y2="3" /><line
                        x1="3"
                        y1="21"
                        x2="10"
                        y2="14"
                    />
                </svg>
            </button>
            <div class="float-stats">
                {data.nodes.length} posts · {data.links.length} connections
            </div>
        {/if}
    </div>

    {#if !isFullscreen}
        <div class="graph-info">
            <span>{data.nodes.length} posts</span>
            <span class="dot">·</span>
            <span>{data.links.length} connections</span>
        </div>
    {/if}
</div>

<style>
    .graph-wrapper {
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        background: var(--bg-secondary);
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    /* Fullscreen: CSS-driven, no DOM rebuild */
    .graph-wrapper.fullscreen {
        position: fixed;
        inset: 0;
        z-index: 200;
        border: none;
        border-radius: 0;
        background: var(--bg-primary);
    }

    /* Widget header */
    .widget-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.5rem 0.75rem;
        border-bottom: 1px solid var(--border-subtle);
    }

    .graph-label {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.06em;
    }

    .expand-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border: 1px solid var(--border);
        border-radius: 4px;
        background: var(--bg-surface);
        color: var(--text-muted);
        cursor: pointer;
        transition: all var(--transition-fast);
    }

    .expand-btn:hover {
        color: var(--accent);
        border-color: var(--accent);
    }

    /* Fullscreen header */
    .fs-bar {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 0.8rem 1.5rem;
        border-bottom: 1px solid var(--border-subtle);
        background: var(--bg-secondary);
        flex-shrink: 0;
    }

    .fs-bar h2 {
        font-size: 1.1rem;
        font-weight: 700;
        margin: 0;
    }

    .fs-stats {
        display: flex;
        gap: 0.4rem;
        font-size: 0.8rem;
        color: var(--text-muted);
        flex: 1;
    }

    .fs-close {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1.2rem;
        border: 1px solid var(--accent);
        border-radius: var(--radius-sm);
        background: var(--accent-dim);
        color: var(--accent);
        font-size: 0.9rem;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        transition: all var(--transition-fast);
    }

    .fs-close:hover {
        background: var(--accent);
        color: #fff;
    }

    /* Canvas area */
    .canvas-area {
        flex: 1;
        min-height: 0;
        position: relative;
    }

    .canvas-area canvas {
        display: block;
        width: 100%;
    }

    .graph-wrapper.fullscreen .canvas-area {
        flex: 1;
    }

    /* Floating fullscreen controls */
    .float-close {
        position: absolute;
        top: 1rem;
        right: 1rem;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border: 1px solid var(--accent);
        border-radius: var(--radius-sm);
        background: var(--bg-secondary);
        color: var(--accent);
        cursor: pointer;
        transition: all var(--transition-fast);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    }

    .float-close:hover {
        background: var(--accent);
        color: #fff;
    }

    .float-stats {
        position: absolute;
        bottom: 1rem;
        left: 1rem;
        z-index: 10;
        padding: 0.35rem 0.75rem;
        background: var(--bg-secondary);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm);
        font-size: 0.75rem;
        color: var(--text-muted);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }

    .graph-wrapper.fullscreen .canvas-area canvas {
        height: 100%;
    }

    .graph-empty {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        color: var(--text-muted);
        font-size: 0.82rem;
        text-align: center;
        min-height: 200px;
    }

    .graph-empty code {
        background: var(--bg-surface);
        padding: 0.1em 0.35em;
        border-radius: 4px;
        font-size: 0.85em;
    }

    .graph-info {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        padding: 0.4rem;
        font-size: 0.7rem;
        color: var(--text-muted);
        border-top: 1px solid var(--border-subtle);
    }

    .dot {
        opacity: 0.4;
    }
</style>
