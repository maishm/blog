#!/usr/bin/env node

import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const dir = join(import.meta.dirname, 'content/writing');
mkdirSync(dir, { recursive: true });

const topics = [
    { prefix: 'Building', subjects: ['Data Pipelines', 'ETL Systems', 'Real-Time Streaming', 'Data Lakes', 'Feature Stores', 'ML Pipelines', 'Batch Processing', 'Data Mesh', 'Event-Driven Architectures', 'CDC Systems'] },
    { prefix: 'Optimizing', subjects: ['SQL Queries', 'Spark Jobs', 'Airflow DAGs', 'dbt Models', 'Data Warehouses', 'Join Performance', 'Window Functions', 'Partitioning Strategies', 'Indexing', 'Query Plans'] },
    { prefix: 'Understanding', subjects: ['Data Contracts', 'Schema Evolution', 'Data Governance', 'Data Quality', 'Metadata Management', 'Lineage Tracking', 'Access Patterns', 'Slowly Changing Dimensions', 'Star Schemas', 'Snowflake Schemas'] },
    { prefix: 'Migrating', subjects: ['to Snowflake', 'to BigQuery', 'from Oracle', 'to dbt', 'to Kafka', 'to Delta Lake', 'to Iceberg', 'Legacy Systems', 'to Cloud', 'Monolith to Microservices'] },
    { prefix: 'Debugging', subjects: ['Data Skew', 'Pipeline Failures', 'Memory Issues', 'Deadlocks', 'Race Conditions', 'Silent Data Loss', 'Schema Drift', 'Timezone Bugs', 'Encoding Problems', 'Network Partitions'] },
    { prefix: 'Reflections on', subjects: ['Data Engineering Culture', 'Technical Leadership', 'Remote Work', 'Code Reviews', 'On-Call Rotations', 'Career Growth', 'Mentoring', 'Conference Talks', 'Open Source', 'Documentation'] },
    { prefix: 'Deep Dive into', subjects: ['Apache Kafka', 'Apache Spark', 'Apache Flink', 'Airflow', 'dbt Core', 'Trino', 'DuckDB', 'Polars', 'Great Expectations', 'Dagster'] },
    { prefix: 'Scaling', subjects: ['Data Teams', 'Ingestion Pipelines', 'Analytics Infrastructure', 'CI/CD for Data', 'Testing Strategies', 'Monitoring Systems', 'Alerting', 'Cost Management', 'Multi-Tenant Systems', 'Global Deployments'] },
    { prefix: 'Comparing', subjects: ['Airflow vs Dagster', 'Spark vs Flink', 'Snowflake vs BigQuery', 'dbt vs Custom SQL', 'Kafka vs Pulsar', 'Parquet vs ORC', 'Delta vs Iceberg', 'Python vs Scala', 'Batch vs Stream', 'SQL vs NoSQL'] },
    { prefix: 'Lessons from', subjects: ['Production Outages', 'Data Migrations', 'Team Scaling', 'Cost Overruns', 'Failed Projects', 'Successful Launches', 'Vendor Evaluations', 'Performance Tuning', 'Security Audits', 'Compliance Work'] },
];

const tags = [
    'data-engineering', 'pipelines', 'sql', 'python', 'spark', 'airflow',
    'dbt', 'kafka', 'snowflake', 'best-practices', 'architecture',
    'performance', 'testing', 'reflections', 'career', 'tools',
    'cloud', 'devops', 'monitoring', 'leadership'
];

const descriptions = [
    'A practical guide with real-world examples and battle-tested patterns.',
    'Lessons learned from production systems serving millions of records daily.',
    'An honest look at what worked, what didn\'t, and what I\'d do differently.',
    'Breaking down complex concepts into actionable engineering practices.',
    'From theory to implementation — a step-by-step walkthrough.',
    'Performance benchmarks, trade-offs, and recommendations.',
    'A deep technical exploration with code examples and diagrams.',
    'Reflections on the human side of building data infrastructure.',
    'Comparing approaches and choosing the right tool for the job.',
    'War stories and hard-won wisdom from years in the trenches.',
];

const allTitles = [];
const allSlugs = [];

// Generate all titles first
for (const topic of topics) {
    for (const subject of topic.subjects) {
        const title = `${topic.prefix} ${subject}`;
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        allTitles.push(title);
        allSlugs.push(slug);
    }
}

// Generate posts
for (let i = 0; i < 100; i++) {
    const title = allTitles[i];
    const slug = allSlugs[i];

    // Random date in 2025-2026
    const startDate = new Date('2025-01-15');
    const dayOffset = Math.floor((i / 100) * 400) + Math.floor(Math.random() * 5);
    const date = new Date(startDate.getTime() + dayOffset * 86400000);
    const dateStr = date.toISOString().split('T')[0];

    // Pick 2-3 random tags
    const postTags = [];
    const numTags = 2 + Math.floor(Math.random() * 2);
    const tagPool = [...tags];
    for (let t = 0; t < numTags; t++) {
        const idx = Math.floor(Math.random() * tagPool.length);
        postTags.push(tagPool.splice(idx, 1)[0]);
    }

    const desc = descriptions[i % descriptions.length];

    // Generate 1-3 random wikilinks to other posts
    const numLinks = 1 + Math.floor(Math.random() * 3);
    const linkTargets = new Set();
    while (linkTargets.size < numLinks) {
        const target = Math.floor(Math.random() * 100);
        if (target !== i) linkTargets.add(target);
    }

    const wikilinkTitles = [...linkTargets].map(t => allTitles[t]);

    const content = `---
title: "${title}"
date: "${dateStr}"
description: "${desc}"
tags:
${postTags.map(t => `  - ${t}`).join('\n')}
published: true
---

${desc}

## Overview

This post explores the topic of ${title.toLowerCase()} from a practical, hands-on perspective. As data engineers, we often encounter these challenges in our daily work.

## Key Takeaways

- Start with the simplest approach that could work
- Measure before optimizing
- Document your decisions and trade-offs
- Automate repetitive tasks

## Code Example

\`\`\`python
def process_${slug.replace(/-/g, '_').slice(0, 30)}(config: dict) -> None:
    """Example implementation."""
    logger.info(f"Starting: {config['name']}")
    
    # Your implementation here
    result = transform(config)
    validate(result)
    
    logger.info(f"Completed: {config['name']}")
\`\`\`

<!--
Related posts for graph connections:
${wikilinkTitles.map(l => `[[${l}]]`).join('\n')}
-->
`;

    writeFileSync(join(dir, `${slug}.md`), content);
}

console.log(`Generated ${allTitles.length} posts in ${dir}`);
console.log(`Sample slugs: ${allSlugs.slice(0, 5).join(', ')}`);
