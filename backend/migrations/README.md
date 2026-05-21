# Sociofy — Database Migrations

## Quick Start

1. **Baseline (one-time):** Run `supabase/schema.sql` via the Supabase SQL Editor to create the initial schema + `schema_migrations` table.

2. **Apply new migrations:**
   ```bash
   cd backend
   npm run migrate
   ```

3. **Create a new migration:**
   ```bash
   touch backend/migrations/$(date +%Y%m%d%H%M%S)_your_change.sql
   ```

## How it works

- Migrations live in `backend/migrations/` as `.sql` files.
- Files are named `YYYYMMDDHHMMSS_description.sql` and executed in sort order.
- Applied migrations are tracked in the `schema_migrations` table (`name`, `applied_at`).
- The runner skips already-applied files and runs only new ones.
- **Baseline:** `000001_init.sql` contains the full schema from `supabase/schema.sql`.

## Rules

- One logical change per migration file.
- Migrations must be idempotent where possible (use `IF NOT EXISTS`).
- Never modify an already-applied migration — create a new one instead.
- Test migrations on a staging project before running in production.

## Supabase `exec_sql` RPC

The runner attempts to use a PostgreSQL function `exec_sql(sql text)` for batch execution. If it doesn't exist, the runner falls back to statement-by-statement parsing.

To create the helper function (run once via SQL Editor):
```sql
CREATE OR REPLACE FUNCTION exec_sql(sql text)
RETURNS void AS $$
BEGIN
  EXECUTE sql;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```
