-- ═══════════════════════════════════════════════════════════
-- Sociofy — Migration Template
-- Name: YYYYMMDDHHMMSS_description.sql
-- ═══════════════════════════════════════════════════════════

-- Use transactions when possible (PostgreSQL runs each migration file
-- in an implicit transaction, so single-file migrations are atomic).

-- Example: add a column
-- ALTER TABLE users ADD COLUMN display_name VARCHAR(100);

-- Example: create an index
-- CREATE INDEX idx_posts_status ON posts(status);

-- Example: backfill data
-- UPDATE users SET display_name = name WHERE display_name IS NULL;

-- After writing, run: npm run migrate
