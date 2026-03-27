-- ═══════════════════════════════════════════════════════════
-- SOCIOFY — Complete Database Schema
-- Supabase (PostgreSQL) — Deploy via SQL Editor
-- ═══════════════════════════════════════════════════════════

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ───────────────────────────────────────────────────────────
-- ENUMS
-- ───────────────────────────────────────────────────────────

CREATE TYPE plan_tier AS ENUM ('free', 'plus', 'pro');
CREATE TYPE user_status AS ENUM ('active', 'deleted');
CREATE TYPE platform_type AS ENUM ('instagram', 'facebook', 'youtube', 'tiktok', 'pinterest', 'linkedin');
CREATE TYPE connection_status AS ENUM ('connected', 'expired', 'disconnected');
CREATE TYPE media_type AS ENUM ('video', 'image');
CREATE TYPE post_status AS ENUM ('draft', 'scheduled', 'completed', 'partial', 'failed');
CREATE TYPE post_platform_status AS ENUM ('pending', 'posting', 'posted', 'error');
CREATE TYPE trigger_type AS ENUM ('comment', 'story_reply', 'incoming_dm', 'live_comment');
CREATE TYPE automation_status AS ENUM ('active', 'paused', 'stopped');
CREATE TYPE dm_status AS ENUM ('queued', 'sent', 'error', 'skipped');

-- ───────────────────────────────────────────────────────────
-- 1. USERS
-- ───────────────────────────────────────────────────────────

CREATE TABLE users (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email                     VARCHAR(255) UNIQUE NOT NULL,
  password_hash             VARCHAR(255),
  name                      VARCHAR(255) NOT NULL,
  niche                     VARCHAR(255),
  plan_tier                 plan_tier NOT NULL DEFAULT 'free',
  two_fa_enabled            BOOLEAN NOT NULL DEFAULT false,
  phone_number              VARCHAR(20),
  referral_code             VARCHAR(20) UNIQUE,
  referred_by               UUID REFERENCES users(id),
  join_date                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  stripe_customer_id        VARCHAR(255),
  stripe_subscription_id    VARCHAR(255),
  subscription_ends_at      TIMESTAMPTZ,
  sessions_invalidated_at   TIMESTAMPTZ,
  status                    user_status NOT NULL DEFAULT 'active',
  deleted_at                TIMESTAMPTZ,
  promo_active              BOOLEAN,
  promo_claimed_at          TIMESTAMPTZ
);

-- ───────────────────────────────────────────────────────────
-- 2. SOCIAL ACCOUNTS (Platform Connections)
-- ───────────────────────────────────────────────────────────

CREATE TABLE social_accounts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform          platform_type NOT NULL,
  platform_user_id  VARCHAR(255) NOT NULL,
  access_token_enc  TEXT NOT NULL,
  access_token_iv   VARCHAR(64) NOT NULL,
  refresh_token_enc TEXT,
  refresh_token_iv  VARCHAR(64),
  token_expires_at  TIMESTAMPTZ,
  status            connection_status NOT NULL DEFAULT 'connected',
  connected_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, platform)
);

-- ───────────────────────────────────────────────────────────
-- 3. POSTS
-- ───────────────────────────────────────────────────────────

CREATE TABLE posts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_text    TEXT,
  media_url       TEXT NOT NULL,
  media_type      media_type NOT NULL,
  scheduled_time  TIMESTAMPTZ,
  status          post_status NOT NULL DEFAULT 'scheduled',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────
-- 4. POST PLATFORMS (per-platform publish status)
-- ───────────────────────────────────────────────────────────

CREATE TABLE post_platforms (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id             UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  platform            platform_type NOT NULL,
  generated_caption   TEXT,
  platform_post_id    VARCHAR(255),
  status              post_platform_status NOT NULL DEFAULT 'pending',
  error_message       TEXT,
  posted_at           TIMESTAMPTZ
);

-- ───────────────────────────────────────────────────────────
-- 5. AUTOMATIONS
-- ───────────────────────────────────────────────────────────

CREATE TABLE automations (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id                     UUID REFERENCES posts(id) ON DELETE SET NULL,
  trigger_type                trigger_type NOT NULL,
  trigger_keywords            VARCHAR(100)[],
  reply_message               TEXT NOT NULL,
  reply_comment               TEXT,
  reply_comment_variations    TEXT[],
  button_text                 VARCHAR(100),
  button_url                  TEXT,
  status                      automation_status NOT NULL DEFAULT 'active',
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────
-- 6. AUTOMATION EVENTS
-- ───────────────────────────────────────────────────────────

CREATE TABLE automation_events (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id     UUID REFERENCES automations(id) ON DELETE SET NULL,
  post_id           UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  comment_id        VARCHAR(255) NOT NULL,
  comment_user_id   VARCHAR(255) NOT NULL,
  comment_text      TEXT,
  received_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed         BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(post_id, comment_id)
);

-- ───────────────────────────────────────────────────────────
-- 7. DM JOBS
-- ───────────────────────────────────────────────────────────

CREATE TABLE dm_jobs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id     UUID NOT NULL REFERENCES automations(id) ON DELETE CASCADE,
  recipient_user_id VARCHAR(255) NOT NULL,
  message_text      TEXT NOT NULL,
  button_text       VARCHAR(100),
  button_url        TEXT,
  status            dm_status NOT NULL DEFAULT 'queued',
  priority          INTEGER NOT NULL DEFAULT 1,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at           TIMESTAMPTZ
);

-- ───────────────────────────────────────────────────────────
-- 8. DM HISTORY
-- ───────────────────────────────────────────────────────────

CREATE TABLE dm_history (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id         UUID REFERENCES automations(id) ON DELETE SET NULL,
  recipient_user_id     VARCHAR(255) NOT NULL,
  message_text          TEXT NOT NULL,
  platform_message_id   VARCHAR(255),
  sent_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────
-- 9. ANALYTICS DAILY
-- ───────────────────────────────────────────────────────────

CREATE TABLE analytics_daily (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform          platform_type NOT NULL,
  date              DATE NOT NULL,
  followers         INTEGER,
  reach             INTEGER,
  engagement_count  INTEGER,
  UNIQUE(user_id, platform, date)
);

-- ───────────────────────────────────────────────────────────
-- 10. BIO PAGES
-- ───────────────────────────────────────────────────────────

CREATE TABLE bio_pages (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  username          VARCHAR(30) UNIQUE NOT NULL,
  links             JSONB NOT NULL DEFAULT '[]',
  branding_enabled  BOOLEAN NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────
-- 11. CAPTION USAGE
-- ───────────────────────────────────────────────────────────

CREATE TABLE caption_usage (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform_count  INTEGER NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────
-- 12. NOTIFICATIONS
-- ───────────────────────────────────────────────────────────

CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        VARCHAR(50) NOT NULL,
  title       VARCHAR(255) NOT NULL,
  body        TEXT,
  metadata    JSONB,
  read        BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────────
-- 13. SESSION LOGS
-- ───────────────────────────────────────────────────────────

CREATE TABLE session_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device      VARCHAR(255),
  ip_address  INET,
  user_agent  TEXT,
  login_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  active      BOOLEAN NOT NULL DEFAULT true
);

-- ───────────────────────────────────────────────────────────
-- 14. ABUSE EVENTS
-- ───────────────────────────────────────────────────────────

CREATE TABLE abuse_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  event_type  VARCHAR(100) NOT NULL,
  detail      JSONB,
  ip_address  INET,
  flagged_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ═══════════════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════════════

-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_referral_code ON users(referral_code);
CREATE INDEX idx_users_plan_tier ON users(plan_tier);

-- Social accounts
CREATE INDEX idx_social_accounts_user_id ON social_accounts(user_id);
CREATE INDEX idx_social_accounts_status ON social_accounts(status);
CREATE INDEX idx_social_accounts_token_expires ON social_accounts(token_expires_at)
  WHERE status = 'connected';

-- Posts
CREATE INDEX idx_posts_user_id_status ON posts(user_id, status);
CREATE INDEX idx_posts_user_id_created ON posts(user_id, created_at DESC);
CREATE INDEX idx_posts_scheduled_time ON posts(scheduled_time)
  WHERE status = 'scheduled' AND scheduled_time IS NOT NULL;

-- Post platforms
CREATE INDEX idx_post_platforms_post_id ON post_platforms(post_id);
CREATE INDEX idx_post_platforms_platform_post_id ON post_platforms(platform_post_id)
  WHERE platform_post_id IS NOT NULL;

-- Automations
CREATE INDEX idx_automations_user_id ON automations(user_id);
CREATE INDEX idx_automations_post_id ON automations(post_id);
CREATE INDEX idx_automations_status ON automations(status) WHERE status = 'active';

-- Automation events
CREATE UNIQUE INDEX idx_automation_events_dedup ON automation_events(post_id, comment_id);
CREATE INDEX idx_automation_events_received_at ON automation_events(received_at DESC);

-- DM jobs
CREATE INDEX idx_dm_jobs_status_priority ON dm_jobs(status, priority DESC)
  WHERE status = 'queued';

-- Analytics daily
CREATE UNIQUE INDEX idx_analytics_daily_unique ON analytics_daily(user_id, platform, date);
CREATE INDEX idx_analytics_daily_user_date ON analytics_daily(user_id, date DESC);

-- Caption usage
CREATE INDEX idx_caption_usage_user_month ON caption_usage(user_id, created_at DESC);

-- Notifications
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read, created_at DESC);

-- Bio pages
CREATE UNIQUE INDEX idx_bio_pages_username ON bio_pages(username);


-- ═══════════════════════════════════════════════════════════
-- ROW-LEVEL SECURITY (RLS)
-- ═══════════════════════════════════════════════════════════

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE dm_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE dm_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE bio_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE caption_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE abuse_events ENABLE ROW LEVEL SECURITY;

-- Users: own data only
CREATE POLICY "Users access own data" ON users
  FOR ALL USING (id = auth.uid());

-- Social accounts: own data only
CREATE POLICY "Users access own social accounts" ON social_accounts
  FOR ALL USING (user_id = auth.uid());

-- Posts: own data only
CREATE POLICY "Users access own posts" ON posts
  FOR ALL USING (user_id = auth.uid());

-- Post platforms: via post ownership
CREATE POLICY "Users access own post platforms" ON post_platforms
  FOR ALL USING (
    post_id IN (SELECT id FROM posts WHERE user_id = auth.uid())
  );

-- Automations: own data only
CREATE POLICY "Users access own automations" ON automations
  FOR ALL USING (user_id = auth.uid());

-- Automation events: via post ownership
CREATE POLICY "Users access own automation events" ON automation_events
  FOR ALL USING (
    post_id IN (SELECT id FROM posts WHERE user_id = auth.uid())
  );

-- DM jobs: via automation ownership
CREATE POLICY "Users access own dm jobs" ON dm_jobs
  FOR ALL USING (
    automation_id IN (SELECT id FROM automations WHERE user_id = auth.uid())
  );

-- DM history: via automation ownership
CREATE POLICY "Users access own dm history" ON dm_history
  FOR ALL USING (
    automation_id IN (SELECT id FROM automations WHERE user_id = auth.uid())
  );

-- Analytics: own data only
CREATE POLICY "Users access own analytics" ON analytics_daily
  FOR ALL USING (user_id = auth.uid());

-- Bio pages: public read, owner write
CREATE POLICY "Bio pages public read" ON bio_pages
  FOR SELECT USING (true);
CREATE POLICY "Bio pages owner write" ON bio_pages
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Bio pages owner update" ON bio_pages
  FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Bio pages owner delete" ON bio_pages
  FOR DELETE USING (user_id = auth.uid());

-- Caption usage: own data only
CREATE POLICY "Users access own caption usage" ON caption_usage
  FOR ALL USING (user_id = auth.uid());

-- Notifications: own data only
CREATE POLICY "Users access own notifications" ON notifications
  FOR ALL USING (user_id = auth.uid());

-- Session logs: own data only
CREATE POLICY "Users access own sessions" ON session_logs
  FOR ALL USING (user_id = auth.uid());

-- Abuse events: admin only (no user access)
CREATE POLICY "No user access to abuse events" ON abuse_events
  FOR ALL USING (false);
