<script lang="ts">
    import SEO from "$lib/components/SEO.svelte";
</script>

<SEO
    title="About"
    description="About Maish — data engineer, pipeline builder, and technical writer."
/>

<div class="about-page">
    <h1>About</h1>

    <div class="about-content prose">
        <p>
            I'm a data engineer passionate about designing reliable, scalable
            data systems. My day-to-day involves building ETL/ELT pipelines,
            optimizing query performance, and making data accessible across
            organizations.
        </p>

        <p>
            This blog is where I share technical deep-dives, lessons learned,
            and occasional reflections on the craft of data engineering. Expect
            topics like pipeline architecture, SQL optimization, cloud
            infrastructure, and the human side of building data teams.
        </p>

        <h2>Tech Stack</h2>

        <div class="tech-grid">
            {#each [{ name: "Python", icon: "🐍" }, { name: "SQL", icon: "🗃️" }, { name: "Apache Spark", icon: "⚡" }, { name: "Airflow", icon: "🌪️" }, { name: "dbt", icon: "🔧" }, { name: "PostgreSQL", icon: "🐘" }, { name: "Snowflake", icon: "❄️" }, { name: "Docker", icon: "🐳" }, { name: "AWS", icon: "☁️" }, { name: "Git", icon: "🔀" }, { name: "Terraform", icon: "🏗️" }, { name: "Kafka", icon: "📨" }] as item}
                <div class="tech-card">
                    <span class="tech-icon">{item.icon}</span>
                    <span class="tech-name">{item.name}</span>
                </div>
            {/each}
        </div>

        <h2>Get in Touch</h2>

        <p>
            Got a question, want to collaborate, or just say hi? Find me on the
            platforms below.
        </p>

        <div class="contact-links">
            <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                class="contact-card"
            >
                <span class="contact-icon">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        ><path
                            d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
                        /></svg
                    >
                </span>
                <div>
                    <span class="label">GitHub</span>
                    <span class="sub">Projects & code</span>
                </div>
            </a>
            <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                class="contact-card"
            >
                <span class="contact-icon">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        ><path
                            d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
                        /></svg
                    >
                </span>
                <div>
                    <span class="label">LinkedIn</span>
                    <span class="sub">Professional network</span>
                </div>
            </a>
        </div>
    </div>
</div>

<style>
    .about-page {
        max-width: var(--content-max-width);
        margin: 0 auto;
    }

    .about-page h1 {
        font-size: 2.25rem;
        font-weight: 800;
        letter-spacing: -0.03em;
        margin-bottom: 1.5rem;
    }

    .about-content p {
        color: var(--text-secondary);
        line-height: 1.8;
    }

    /* Tech Grid */
    .tech-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
        gap: 0.65rem;
        margin-bottom: 1.5rem;
    }

    .tech-card {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.6rem 0.8rem;
        background: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm);
        transition: all var(--transition-fast);
    }

    .tech-card:hover {
        border-color: var(--accent);
        transform: translateY(-1px);
    }

    .tech-icon {
        font-size: 1.15rem;
    }

    .tech-name {
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--text-primary);
    }

    /* Contact */
    .contact-links {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 0.75rem;
    }

    .contact-card {
        display: flex;
        align-items: center;
        gap: 0.85rem;
        padding: 0.9rem 1.1rem;
        background: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        text-decoration: none;
        transition: all var(--transition-fast);
    }

    .contact-card:hover {
        border-color: var(--accent);
        transform: translateY(-1px);
    }

    .contact-icon {
        color: var(--text-muted);
        transition: color var(--transition-fast);
    }

    .contact-card:hover .contact-icon {
        color: var(--accent);
    }

    .label {
        display: block;
        font-weight: 600;
        font-size: 0.9rem;
        color: var(--text-primary);
    }

    .sub {
        display: block;
        font-size: 0.75rem;
        color: var(--text-muted);
    }
</style>
