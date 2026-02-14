---
title: "Data Pipelines 101: Lessons from the Trenches"
date: "2026-02-10"
description: "A practical guide to building data pipelines that don't break at 3am. Lessons learned from years of building and maintaining production data infrastructure."
tags:
  - data-engineering
  - pipelines
  - best-practices
published: true
---

After years of building data pipelines, I've learned that the difference between a pipeline that works and one that *works in production* comes down to a handful of principles.

## The Golden Rules

### 1. Idempotency Is Non-Negotiable

Every pipeline step should produce the same result whether it runs once or ten times. This means:

- Use `MERGE` or `INSERT ... ON CONFLICT` instead of plain `INSERT`
- Design transformations to be re-runnable
- Partition your data by processing date

```python
def upsert_records(df: pd.DataFrame, table: str, key_columns: list[str]):
    """Idempotent upsert using staging table pattern."""
    staging_table = f"{table}_staging"
    
    # Load to staging
    df.to_sql(staging_table, engine, if_exists="replace", index=False)
    
    # Merge into target
    key_match = " AND ".join(
        f"target.{col} = staging.{col}" for col in key_columns
    )
    
    merge_sql = f"""
        MERGE INTO {table} AS target
        USING {staging_table} AS staging
        ON {key_match}
        WHEN MATCHED THEN UPDATE SET *
        WHEN NOT MATCHED THEN INSERT *
    """
    engine.execute(merge_sql)
```

### 2. Fail Loudly, Recover Gracefully

Silent failures are the worst kind. Add assertions at every stage:

```python
def validate_output(df: pd.DataFrame, expectations: dict):
    """Validate pipeline output against expectations."""
    errors = []
    
    if df.empty:
        errors.append("Output DataFrame is empty")
    
    if "row_count_min" in expectations:
        if len(df) < expectations["row_count_min"]:
            errors.append(
                f"Row count {len(df)} below minimum {expectations['row_count_min']}"
            )
    
    if "null_columns" in expectations:
        for col in expectations["null_columns"]:
            null_count = df[col].isnull().sum()
            if null_count > 0:
                errors.append(f"Found {null_count} nulls in column '{col}'")
    
    if errors:
        raise PipelineValidationError("\n".join(errors))
```

### 3. Monitor Everything

You can't fix what you can't see. Key metrics to track:

| Metric | Why It Matters |
|--------|---------------|
| Row counts | Detect data loss or duplication |
| Freshness | Know when data stops flowing |
| Schema changes | Catch upstream breaking changes |
| Processing time | Spot performance degradation |

### 4. Keep Your SQL Clean

Complex SQL is inevitable in data engineering, but it doesn't have to be unreadable:

```sql
-- Use CTEs to tell a story
WITH raw_events AS (
    -- Step 1: Get raw events with basic filtering
    SELECT *
    FROM {{ source('app', 'events') }}
    WHERE event_date >= '{{ var("start_date") }}'
      AND event_type IS NOT NULL
),

enriched_events AS (
    -- Step 2: Join with user dimensions
    SELECT
        e.*,
        u.account_type,
        u.signup_date,
        DATEDIFF('day', u.signup_date, e.event_date) AS days_since_signup
    FROM raw_events e
    LEFT JOIN {{ ref('dim_users') }} u
        ON e.user_id = u.user_id
)

-- Step 3: Final aggregation
SELECT
    event_date,
    account_type,
    COUNT(*) AS event_count,
    COUNT(DISTINCT user_id) AS unique_users
FROM enriched_events
GROUP BY 1, 2
```

## The Hard-Won Lessons

1. **Test with real data volumes.** A pipeline that works on 1,000 rows will break on 10 million.
2. **Version your schemas.** Use migration tools like Alembic or Flyway.
3. **Document your assumptions.** That `WHERE status = 'active'` filter? Write down *why* it's there.
4. **Build for the 3am failure.** Because that's when it will happen.

The best pipeline is the one nobody has to think about. Build it right, test it hard, and automate the boring parts.

_This is part of my series on data engineering fundamentals. See also my [[Hello World|introduction post]] for what to expect on this blog._
