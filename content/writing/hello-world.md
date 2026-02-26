---
title: Hello World
date: "2026-02-14"
description: "Welcome to my new blog — built with SvelteKit, powered by Markdown, and inspired by Obsidian."
tags:
  - meta
  - intro
coverImage: /images/hero.png
published: true
---

Welcome to my corner of the internet! 👋

I've been wanting to build a personal blog for a while now, and I finally got around to it. This site is built with **SvelteKit** and uses **Markdown** for all blog posts — so writing is as simple as opening a `.md` file and typing.

## Why Build a Blog?

As a data engineer, I spend most of my time building things that are invisible to most people — pipelines, transformations, infrastructure. A blog gives me a place to:

- **Document what I learn** so future-me doesn't have to re-discover things
- **Share techniques** that might help other engineers
- **Reflect** on the non-technical side of the work

![Blog Hero Image](/images/hero.png)

## The Tech Stack

This blog is intentionally simple:

- **SvelteKit** for the framework
- **mdsvex** for Markdown processing
- **Shiki** for syntax highlighting (with the Catppuccin Mocha theme)
- **GitHub Pages** for hosting

Here's a quick Python snippet just to make sure syntax highlighting works:

```python
def build_pipeline(config: dict) -> Pipeline:
    """Build a data pipeline from configuration."""
    steps = []
    for step_config in config["steps"]:
        step = StepFactory.create(step_config)
        steps.append(step)
    
    return Pipeline(
        name=config["name"],
        steps=steps,
        schedule=config.get("schedule", "daily")
    )
```

And some SQL, because what's a data engineering blog without SQL:

```sql
WITH daily_metrics AS (
    SELECT
        date_trunc('day', created_at) AS day,
        COUNT(*) AS total_events,
        COUNT(DISTINCT user_id) AS unique_users
    FROM events
    WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
    GROUP BY 1
)
SELECT
    day,
    total_events,
    unique_users,
    ROUND(total_events::numeric / NULLIF(unique_users, 0), 2) AS events_per_user
FROM daily_metrics
ORDER BY day DESC;
```

## What's Next?

I'll be writing about the tools and patterns I use daily — starting with [[Data Pipelines 101]]. Expect posts on topics like:

- Building reliable data pipelines with Airflow and dbt
- SQL optimization techniques
- Data modeling patterns
- The occasional life-as-an-engineer reflection

Stay tuned. ✌️
