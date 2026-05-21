// ═══════════════════════════════════════════════════════════
// Sociofy — Database Migration Runner
// Usage: npm run migrate
// ═══════════════════════════════════════════════════════════

import fs from 'fs';
import path from 'path';
import { supabase } from '../lib/supabase';

const MIGRATIONS_DIR = path.join(__dirname, '../../migrations');

interface MigrationRecord {
  id: number;
  name: string;
  applied_at: string;
}

async function ensureMigrationsTable(): Promise<void> {
  const { error } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `,
  });

  // If exec_sql RPC doesn't exist, fall back to raw REST query
  if (error) {
    console.warn('[migrate] exec_sql RPC not available, trying raw query...');
    const { error: rawErr } = await supabase
      .from('schema_migrations')
      .select('id')
      .limit(0);

    // If table doesn't exist, we can't create it via REST easily.
    // The user must run the initial schema.sql through Supabase SQL Editor first.
    if (rawErr && rawErr.message?.includes('does not exist')) {
      console.error(
        '[migrate] schema_migrations table does not exist. Please run the baseline migration first via Supabase SQL Editor.'
      );
      process.exit(1);
    }
  }
}

async function getAppliedMigrations(): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('schema_migrations')
    .select('name')
    .returns<{ name: string }[]>();

  if (error) {
    console.error('[migrate] Failed to read schema_migrations:', error.message);
    process.exit(1);
  }

  return new Set((data || []).map((r) => r.name));
}

function listMigrationFiles(): string[] {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    console.error('[migrate] Migrations directory not found:', MIGRATIONS_DIR);
    process.exit(1);
  }

  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();
}

async function runMigration(filename: string, sql: string): Promise<void> {
  console.log(`[migrate] Applying ${filename} ...`);

  // Split by statement separator, but be careful with $$ blocks
  // Simple approach: execute entire file as one statement batch via RPC
  const { error } = await supabase.rpc('exec_sql', { sql });

  if (error) {
    // Fallback: try statement-by-statement parsing (naive)
    const statements = sql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));

    for (const stmt of statements) {
      const fullStmt = stmt + ';';
      const { error: stmtErr } = await supabase.rpc('exec_sql', { sql: fullStmt });
      if (stmtErr) {
        console.error(`[migrate] Error in ${filename}:`, stmtErr.message);
        console.error('[migrate] Statement:', fullStmt.slice(0, 200));
        throw stmtErr;
      }
    }
  }

  // Record migration
  const { error: insertErr } = await supabase
    .from('schema_migrations')
    .insert({ name: filename });

  if (insertErr) {
    console.error('[migrate] Failed to record migration:', insertErr.message);
    throw insertErr;
  }

  console.log(`[migrate] ✅ ${filename} applied.`);
}

async function main() {
  console.log('[migrate] Checking schema_migrations table...');
  await ensureMigrationsTable();

  const applied = await getAppliedMigrations();
  const files = listMigrationFiles();

  console.log(`[migrate] ${applied.size} applied, ${files.length} total migrations found.`);

  let ran = 0;
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`[migrate] ⏭️  ${file} (already applied)`);
      continue;
    }

    const filepath = path.join(MIGRATIONS_DIR, file);
    const sql = fs.readFileSync(filepath, 'utf-8');

    await runMigration(file, sql);
    ran++;
  }

  if (ran === 0) {
    console.log('[migrate] ✅ Database is up to date.');
  } else {
    console.log(`[migrate] ✅ ${ran} migration(s) applied successfully.`);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('[migrate] Fatal error:', err);
  process.exit(1);
});
