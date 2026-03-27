# SOCIOFY — Backend Flow & Handling Document

**Document Type:** Internal Engineering Reference  
**Version:** 1.0  
**Status:** Confidential  
**Scope:** All backend systems, pipelines, data flows, rate limiting, and error handling

---

> **Purpose of this document:** This is the single source of truth for every backend system Sociofy operates. It covers how each pipeline works step by step, how data flows between services, how every rate limit is enforced, how errors are caught and recovered, and how the system behaves under failure. Every engineer building on this system should read this document before writing any backend code.

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Infrastructure & Service Map](#2-infrastructure--service-map)
3. [Authentication & Session Management](#3-authentication--session-management)
4. [OAuth Token Lifecycle — Social Platform Connections](#4-oauth-token-lifecycle--social-platform-connections)
5. [Media Upload Pipeline](#5-media-upload-pipeline)
6. [Multi-Platform Publishing Pipeline](#6-multi-platform-publishing-pipeline)
7. [AutoDM Pipeline](#7-autodm-pipeline)
8. [AI Smart Captions Pipeline](#8-ai-smart-captions-pipeline)
9. [Analytics Pipeline](#9-analytics-pipeline)
10. [Link-in-Bio System](#10-link-in-bio-system)
11. [Queue Architecture — BullMQ](#11-queue-architecture--bullmq)
12. [Rate Limiting — Complete Reference](#12-rate-limiting--complete-reference)
13. [Plan Enforcement Layer](#13-plan-enforcement-layer)
14. [Payment Processing Pipeline](#14-payment-processing-pipeline)
15. [Webhook Handling — Inbound](#15-webhook-handling--inbound)
16. [Notification System](#16-notification-system)
17. [Error Handling & Recovery](#17-error-handling--recovery)
18. [Database Schema & Data Integrity](#18-database-schema--data-integrity)
19. [Security Layer](#19-security-layer)
20. [Monitoring & Observability](#20-monitoring--observability)
21. [Environment Configuration](#21-environment-configuration)
22. [Scaling Thresholds & Upgrade Triggers](#22-scaling-thresholds--upgrade-triggers)

---

## 1. System Architecture Overview

Sociofy's backend is event-driven and built entirely around a queue-worker model. The API server is thin — it receives requests, validates them, writes to the database, enqueues jobs, and returns a response. It never calls social platform APIs directly. All platform interactions happen asynchronously through dedicated worker processes consuming named queues.

This design delivers four things:
- **No UI blocking** — the creator gets an immediate response while heavy work happens in the background
- **Horizontal scaling** — workers can be scaled independently from the API layer
- **Failure isolation** — a crash in one worker does not affect other workers or the API
- **Robust retry logic** — every job has a defined retry schedule before it reaches the dead-letter queue

### Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                     CREATOR (Browser)                   │
│             Next.js / React — Vercel CDN                │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTPS
┌───────────────────────▼─────────────────────────────────┐
│                    API LAYER                            │
│         Node.js on Vercel / Supabase Edge Functions     │
│  Auth · Validation · Plan Enforcement · Job Enqueueing  │
└───────┬──────────────────────────────────┬──────────────┘
        │                                  │
        │ Reads/Writes                     │ Enqueues Jobs
        ▼                                  ▼
┌───────────────────┐           ┌──────────────────────────┐
│  SUPABASE (PG)    │           │   BULLMQ / REDIS          │
│  Primary Database │           │   (Upstash)               │
│  RLS Enforced     │           │   Named Queues            │
└───────────────────┘           └──────────┬───────────────┘
                                           │ Consumes
              ┌────────────────────────────┼────────────────────────────┐
              │                            │                            │
              ▼                            ▼                            ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│    PostWorker       │  │   AutoDMWorker       │  │  AnalyticsWorker    │
│  (publishing_queue) │  │    (dm_queue)        │  │ (analytics_queue)   │
└──────────┬──────────┘  └──────────┬──────────┘  └──────────┬──────────┘
           │                        │                         │
           ▼                        ▼                         ▼
   Platform APIs           Instagram Messaging API     Platform Analytics APIs
   (IG, YT, TT, PIN, FB)                              (nightly batch)

              ┌──────────────────────────────────────────────┐
              │               CLOUDFLARE R2                  │
              │      Temporary media storage (~15 min)       │
              │         Zero egress fees — critical          │
              └──────────────────────────────────────────────┘

              ┌──────────────────────────────────────────────┐
              │            UPSTASH REDIS (separate)          │
              │   Rate limit counters · Deduplication keys   │
              │   Session cache · DM rate windows            │
              └──────────────────────────────────────────────┘
```

---

## 2. Infrastructure & Service Map

| Layer | Service | Plan | Purpose |
|---|---|---|---|
| Frontend Hosting | Vercel | Pro ($20/mo) | Next.js SSR, global CDN, API routes |
| Database + Auth | Supabase | Pro ($25/mo) | PostgreSQL, RLS, Auth, Realtime |
| Media Storage | Cloudflare R2 | ~$0.015/GB stored | Temporary video/image staging. Zero egress. |
| Queue Manager | BullMQ + Upstash Redis | Pay-per-request | Named queues, priority lanes, delayed jobs |
| Background Jobs | Trigger.dev or Inngest | Free → $50/mo | Long-running jobs beyond Vercel's 10s limit |
| AI Primary | OpenAI GPT-4o-mini | $0.15/1M in · $0.60/1M out | Caption generation |
| AI Fallback | Gemini 2.0 Flash | $0.10/1M in · $0.40/1M out | 100% uptime guarantee for captions |
| Payments (India) | Razorpay | 2% flat | Indian users — eliminates fixed fee problem |
| Payments (Global) | Stripe | 2.9% + $0.30/txn | All non-Indian users |
| Transactional Email | Resend | Free → $20/mo | OTP, alerts, post status, receipts |
| Marketing Email | Loops.so | $49/mo at scale | Creator lifecycle emails |
| SMS OTP | MSG91 / 2factor.in | ~$0.001–$0.002/SMS | Phone verification for email signups |
| Rate Limit Cache | Upstash Redis | Pay-per-request | DM counters, deduplication, session data |
| Error Monitoring | Sentry | Team $26/mo | Real-time error capture, alerting |
| Product Analytics | PostHog | Free Year 1 | User behaviour, activation tracking |
| Infrastructure Metrics | Prometheus + Grafana | Self-hosted | Queue depth, worker throughput, latency |
| DNS + DDoS | Cloudflare | Free tier | DNS, DDoS mitigation, SSL termination |
| Legal/Privacy | Termly or iubenda | ~$30/mo | GDPR compliance, policy management |

---

## 3. Authentication & Session Management

### 3.1 Google OAuth Flow (Path A)

```
Creator clicks "Continue with Google"
        │
        ▼
Frontend redirects to Google OAuth consent URL
(scope: profile, email)
        │
        ▼
Creator authorises on Google
        │
        ▼
Google redirects to /api/auth/callback/google
with ?code=[auth_code]
        │
        ▼
API Layer exchanges code for Google access token
        │
        ▼
API fetches creator profile from Google (name, email, avatar)
        │
        ▼
Check: does a user with this email already exist in `users`?
        │
   Exists? ├── YES → Log in existing user, issue new session JWT
        │
       NO
        │
        ▼
Create new user record:
  - id: UUID (generated)
  - email: from Google
  - name: from Google
  - plan_tier: 'free'
  - referral_code: generated (nanoid, 8 chars)
  - referred_by: from URL param if present
  - join_date: NOW()
  - two_fa_enabled: false
        │
        ▼
Issue JWT session token (signed with APP_JWT_SECRET)
  - payload: { user_id, plan_tier, iat, exp }
  - expiry: 7 days
  - stored: httpOnly cookie (not localStorage)
        │
        ▼
Dispatch welcome email via Resend (async, non-blocking)
        │
        ▼
Redirect to /onboarding
```

**Session token structure:**
```json
{
  "user_id": "uuid",
  "plan_tier": "free",
  "iat": 1700000000,
  "exp": 1700604800
}
```

---

### 3.2 Email + OTP Flow (Path B)

```
Creator submits signup form:
  { name, email, password, phone_number }
        │
        ▼
API validates:
  - email format (regex)
  - password strength (min 8 chars, 1 uppercase, 1 number)
  - phone format (E.164 standard)
  - email not already registered
  - phone not already registered
        │
  Validation fails? → Return 400 with field-level errors
        │
  Passes
        ▼
Hash password with bcrypt (cost factor: 12)
        │
        ▼
Generate 6-digit OTP (crypto.randomInt)
Store in Redis:
  key: otp:{phone_number}
  value: { otp_hash: bcrypt(otp), attempts: 0 }
  TTL: 600 seconds (10 minutes)
        │
        ▼
Send OTP via MSG91 / 2factor.in SMS gateway
        │
        ▼
Return 200 to frontend: { message: "OTP sent", phone_last4: "XXXX" }
        │
        ▼
Creator enters 6-digit OTP in UI
        │
        ▼
API receives: { phone_number, otp }

Fetch Redis key: otp:{phone_number}
  Not found? → "Code expired. Request a new one." (410)
  Found:
        │
        ▼
Increment attempts counter in Redis
  attempts >= 5? → "Too many incorrect attempts." (429)
  Lock key for 15 minutes
        │
        ▼
Verify OTP (bcrypt compare)
  Mismatch? → "Incorrect code. X attempts remaining." (401)
        │
  Match
        ▼
Delete Redis key (OTP consumed)
        │
        ▼
Create user record (same fields as Google OAuth path)
Store password hash in `users.password_hash`
Store phone in `users.phone_number`
        │
        ▼
Issue JWT session token (same structure as above)
        │
        ▼
Redirect to /onboarding
```

### 3.3 OTP Resend Logic

```
Creator requests OTP resend
        │
        ▼
Check Redis for existing key: otp:{phone_number}
        │
Key exists and was created < 60 seconds ago?
  └── YES → Return 429: "Please wait before requesting a new code."
        │
Key exists, created > 60 seconds ago, resend_count < 3?
  └── YES → Generate new OTP, overwrite Redis key, resend SMS
        │
resend_count >= 3?
  └── YES → Return 429: "Maximum resend attempts reached. Contact support."
        │
Key does not exist (expired)?
  └── → Generate new OTP, new Redis key, send SMS
```

### 3.4 Session Management

**JWT Verification Middleware** (runs on every protected API route):
```
Request arrives at protected endpoint
        │
        ▼
Extract JWT from httpOnly cookie
        │
No cookie? → 401 Unauthorized
        │
Verify signature against APP_JWT_SECRET
  Invalid signature? → 401 Unauthorized
        │
Check expiry (exp claim)
  Expired? → 401 Unauthorized (frontend redirects to /login)
        │
Decode payload: { user_id, plan_tier }
        │
Attach to request context: req.user = { id, plan_tier }
        │
Proceed to route handler
```

**Session invalidation:**
- Logout from one device: delete specific session record from `session_logs`, JWT remains valid until expiry (stateless limitation — short expiry mitigates this)
- Logout from all devices: store `sessions_invalidated_at` timestamp on user record. JWT middleware checks: if `iat < sessions_invalidated_at` → reject token
- Password reset: triggers logout from all devices automatically

**Token refresh:**
- JWT expiry: 7 days
- At day 6 (1 day before expiry): frontend detects expiry approaching (checks `exp` claim on each request), silently requests a new token from `/api/auth/refresh`
- Refresh endpoint issues a new JWT with a fresh 7-day expiry
- No refresh token pattern required at this scale — the 7-day window is acceptable

### 3.5 Two-Factor Authentication

**For Google OAuth users:** Google's own 2FA covers this. Sociofy does not impose additional 2FA.

**For email users — SMS OTP on every login:**

```
Creator submits login form: { email, password }
        │
        ▼
Fetch user by email from `users`
Not found? → 401: "Invalid credentials" (generic — do not reveal if email exists)
        │
        ▼
Check login attempt count for this IP (Redis: login_attempts:{ip})
  >= 5 attempts in last 60 seconds? → 429: lockout response
        │
        ▼
bcrypt.compare(submitted_password, user.password_hash)
  Mismatch? → Increment attempt counter, return 401: "Invalid credentials"
        │
  Match
        ▼
Generate 6-digit OTP, store in Redis: otp_login:{user_id} (TTL: 300s)
Send OTP to user.phone_number via SMS
        │
        ▼
Return 200: { message: "OTP sent to your registered number" }
        │
Creator submits OTP
        │
        ▼
Verify OTP (same logic as signup OTP)
On success: issue JWT, log session to `session_logs`
```

---

## 4. OAuth Token Lifecycle — Social Platform Connections

### 4.1 Initial Connection Flow

```
Creator clicks "Connect [Platform]" in UI
        │
        ▼
Frontend redirects to platform OAuth URL
(constructed server-side with correct scopes, redirect_uri, state param)
        │
State param = signed JWT containing { user_id, platform, csrf_token }
        │
        ▼
Creator authorises on platform
        │
        ▼
Platform redirects to /api/oauth/callback?code=...&state=...
        │
        ▼
API verifies state JWT signature (CSRF protection)
  Invalid? → 400: "Invalid OAuth state"
        │
        ▼
API exchanges code for tokens:
  POST platform_token_endpoint
  { code, client_id, client_secret, redirect_uri, grant_type: "authorization_code" }
        │
        ▼
Receive: { access_token, refresh_token, expires_in, scope }
        │
        ▼
Verify scope covers required permissions
  Insufficient scope? → Return error, prompt creator to reconnect with full permissions
        │
        ▼
Encrypt both tokens with AES-256-GCM:
  key = ENCRYPTION_KEY (from secrets manager, never in env file)
  iv = crypto.randomBytes(16) — stored alongside encrypted value
        │
        ▼
Upsert `social_accounts` record:
  { user_id, platform, platform_user_id, access_token_enc, refresh_token_enc,
    token_expires_at: NOW() + expires_in, status: 'connected', connected_at: NOW() }
        │
        ▼
If platform = Instagram:
  Register Meta webhook subscription for this creator's posts
  (see Section 15 — Webhook Handling)
        │
        ▼
Trigger initial analytics batch job for this user+platform
  (queues an immediate fetch rather than waiting for nightly batch)
        │
        ▼
Return success to frontend
```

**Scopes requested per platform:**

| Platform | Scopes |
|---|---|
| Instagram | `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments`, `instagram_manage_messages`, `pages_read_engagement` |
| YouTube | `https://www.googleapis.com/auth/youtube.upload`, `https://www.googleapis.com/auth/youtube.readonly` |
| TikTok | `video.upload`, `user.info.basic` |
| Pinterest | `boards:read`, `pins:write` |
| Facebook | `pages_manage_posts`, `pages_read_engagement` |

### 4.2 Token Auto-Refresh

A background job runs every 6 hours checking for tokens expiring within 24 hours.

```
Token Refresh Scheduler (runs every 6 hours via cron):
        │
        ▼
Query `social_accounts`:
  WHERE status = 'connected'
  AND token_expires_at < NOW() + INTERVAL '24 hours'
        │
        ▼
For each expiring token:
        │
        ▼
Decrypt refresh_token
        │
        ▼
POST to platform token refresh endpoint:
  { grant_type: "refresh_token", refresh_token: decrypted_token,
    client_id, client_secret }
        │
  Success?
        ├── YES:
        │     Encrypt new access_token and refresh_token
        │     Update `social_accounts`:
        │       access_token_enc, refresh_token_enc,
        │       token_expires_at = NOW() + new_expires_in
        │
        └── FAIL (refresh token revoked or expired):
              Update `social_accounts`.status = 'expired'
              Create notification record for creator (type: 'token_expired')
              Send email to creator via Resend
              Pause all active automations for this platform
```

**Platform-specific token lifetimes:**

| Platform | Access Token Lifetime | Refresh Token Lifetime |
|---|---|---|
| Instagram/Meta | 60 days (long-lived) | Does not expire if used within 60 days |
| YouTube (Google) | 1 hour | Indefinite (until revoked) |
| TikTok | 24 hours | 365 days |
| Pinterest | 30 days | 365 days |
| Facebook | 60 days | Does not expire if used within 60 days |

### 4.3 Token Revocation Detection

When any worker makes an API call and receives a `401 Unauthorized` or specific revocation error:

```
API call returns 401 / token_revoked error
        │
        ▼
Worker catches error
        │
        ▼
Update `social_accounts`.status = 'expired'
        │
        ▼
Log to Sentry with { user_id, platform, error_code }
        │
        ▼
Create notification for creator
Send email: "[Platform] connection needs to be reconnected"
        │
        ▼
Pause all active automations for this platform
        │
        ▼
Mark current job as failed (job will not retry — token is invalid)
Move to dead-letter queue with reason: 'token_revoked'
```

---

## 5. Media Upload Pipeline

### 5.1 Presigned URL Generation

Media never passes through Sociofy's API servers. The upload goes directly from the creator's browser to Cloudflare R2.

```
Creator selects file in UI
        │
        ▼
Frontend: client-side validation only (warn, never reject):
  - File type check: accept MP4, MOV, JPG, PNG
  - File size check: warn if > 4GB (platform limits may apply)
  - No modification to file under any circumstances
        │
        ▼
Frontend requests presigned URL:
  POST /api/media/presign
  Body: { filename, content_type, file_size }
        │
        ▼
API middleware: verify JWT, extract user_id
        │
        ▼
Generate R2 presigned PUT URL:
  - Bucket: sociofy-media-staging
  - Key: uploads/{user_id}/{uuid}/{filename}
  - Expires: 900 seconds (15 minutes — enough for large file upload)
  - Content-Type: must match submitted content_type
        │
        ▼
Return to frontend: { presigned_url, object_key, expires_at }
        │
        ▼
Frontend: PUT file directly to presigned URL
  - No Sociofy server involvement
  - Progress tracked via XMLHttpRequest or fetch with ReadableStream
  - Upload progress shown to creator in real-time
        │
        ▼
On upload complete (HTTP 200 from R2):
  Frontend stores object_key for use in publish request
```

### 5.2 R2 Bucket Configuration

```yaml
Bucket: sociofy-media-staging
Region: auto (Cloudflare global)
Access: Private (presigned URLs only)
CORS:
  - AllowedOrigins: ["https://sociofy.bio"]
  - AllowedMethods: [PUT]
  - AllowedHeaders: [Content-Type, Content-Length]
  - MaxAgeSeconds: 3000
Lifecycle Rules:
  - Rule: delete_after_30_minutes
    Filter: prefix "uploads/"
    Expiration: 30 minutes
    (Safety net — workers should have consumed the file within ~15 minutes)
```

### 5.3 Upload Failure Handling

| Failure | Creator Experience | System Action |
|---|---|---|
| Presign request fails | "Upload unavailable. Please try again." | Log to Sentry, return 503 |
| Upload to R2 times out | "Upload failed. Check your connection." | Frontend retries automatically (max 3 times) |
| Upload partially completes | R2 rejects incomplete uploads after multipart timeout | Creator must re-upload |
| File type rejected by R2 CORS | "This file type is not supported." | 403 from R2, frontend shows error |

---

## 6. Multi-Platform Publishing Pipeline

### 6.1 Publish Request Flow (API Layer)

```
Creator clicks Publish in UI
        │
        ▼
POST /api/posts/publish
Body: {
  object_key: "uploads/{user_id}/{uuid}/video.mp4",
  media_type: "video",
  platforms: ["instagram", "tiktok", "youtube"],
  captions: {
    instagram: "caption text...",
    tiktok: "caption text...",
    youtube: "caption text..."
  },
  scheduled_time: null  // null = publish immediately
}
        │
        ▼
JWT middleware: verify session, extract { user_id, plan_tier }
        │
        ▼
Plan Enforcement: check monthly post count
  SELECT COUNT(*) FROM posts
  WHERE user_id = ? AND created_at >= start_of_current_month()
  AND status NOT IN ('failed')
        │
  Free plan: count >= 12 → 403: "Monthly post limit reached"
  Plus plan: count >= 60 → 403: "Monthly post limit reached"
  Pro plan: no limit
        │
        ▼
Validate all requested platforms are connected:
  SELECT platform FROM social_accounts
  WHERE user_id = ? AND platform IN (requested_platforms)
  AND status = 'connected'
        │
  Any missing? → 400: "Platform [X] is not connected. Connect it first."
        │
        ▼
Verify R2 object exists:
  HEAD request to R2 object_key
  Not found? → 400: "Media file not found. Please re-upload."
        │
        ▼
Create `posts` record:
  { user_id, content_text (from captions context), media_url: object_key,
    media_type, scheduled_time, status: 'scheduled', created_at: NOW() }
        │
        ▼
For each requested platform, create `post_platforms` record:
  { post_id, platform, generated_caption, status: 'pending' }
        │
        ▼
For each platform, enqueue PostJob into posting_queue:
  {
    job_id: uuid,
    post_id,
    post_platform_id,
    user_id,
    platform,
    object_key,
    media_type,
    caption,
    priority: plan_tier === 'pro' ? 10 : plan_tier === 'plus' ? 5 : 1
  }
        │
        ▼
Return 202 Accepted: { post_id, status: "queued", platforms: [...] }
(Frontend begins polling /api/posts/{post_id}/status for real-time updates)
```

### 6.2 PostWorker — Job Execution

```
PostWorker picks up PostJob from posting_queue (highest priority first)
        │
        ▼
Update `post_platforms`.status = 'posting'
        │
        ▼
Fetch social_accounts record for user_id + platform
Decrypt access_token
        │
        ▼
Request R2 presigned GET URL for the object_key
(URL expires in 300 seconds — enough for streaming to platform API)
        │
        ▼
Call platform-specific publish function:
```

**Per-platform publish implementations:**

**Instagram:**
```
1. POST https://graph.instagram.com/v19.0/{ig_user_id}/media
   Body: { video_url: r2_presigned_url, caption, media_type: VIDEO }
   Response: { id: creation_id }

2. Poll /media/{creation_id}?fields=status_code every 5 seconds
   Until: status_code = FINISHED (or ERROR after timeout)

3. POST https://graph.instagram.com/v19.0/{ig_user_id}/media_publish
   Body: { creation_id }
   Response: { id: platform_post_id }
```

**YouTube:**
```
1. POST https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable
   Body: { snippet: { title, description: caption }, status: { privacyStatus: "public" } }
   Response: Location header = resumable upload URL

2. Stream video from R2 GET → resumable upload URL
   (chunked transfer, 8MB chunks)
   Response: { id: platform_post_id }
```

**TikTok:**
```
1. POST https://open.tiktokapis.com/v2/post/publish/video/init/
   Body: { post_info: { title: caption, privacy_level: "PUBLIC_TO_EVERYONE" },
           source_info: { source: "PULL_FROM_URL", video_url: r2_presigned_url } }
   Response: { publish_id }

2. Poll /post/publish/status/fetch/ with publish_id
   Until: status = PUBLISH_COMPLETE or FAILED
```

**Pinterest:**
```
1. POST https://api.pinterest.com/v5/pins
   Body: { board_id, media_source: { source_type: "video_url", url: r2_presigned_url },
           description: caption }
   Response: { id: platform_post_id }
```

**Facebook:**
```
1. POST https://graph.facebook.com/v19.0/{page_id}/videos
   Body: { file_url: r2_presigned_url, description: caption }
   Response: { id: platform_post_id }
```

### 6.3 PostWorker — Success & Failure Handling

```
Platform API responds
        │
        ├── SUCCESS (HTTP 200, post_id received):
        │     Update `post_platforms`:
        │       status = 'posted'
        │       platform_post_id = received ID
        │       posted_at = NOW()
        │     Check if all platforms for this post are now 'posted':
        │       YES → Update `posts`.status = 'completed'
        │       SOME posted, SOME still pending → Update `posts`.status stays 'scheduled'
        │       ALL failed → Update `posts`.status = 'failed'
        │       MIX of posted + failed → Update `posts`.status = 'partial'
        │     Create notification: "Posted successfully to [Platform]"
        │
        └── FAILURE (4xx / 5xx / timeout):
              Log error details to Sentry
              Determine retry eligibility:
                - HTTP 401/403 (auth error) → DO NOT retry, mark as token issue
                - HTTP 429 (rate limited) → retry with extended backoff
                - HTTP 5xx (platform server error) → retry as scheduled
                - Timeout → retry as scheduled
              BullMQ handles retry scheduling automatically
              On final failure (all retries exhausted):
                Update `post_platforms`.status = 'error'
                Store error_message in `post_platforms`.error_message
                Update `posts`.status accordingly
                Move job to dead_letter_queue
                Create notification: "Failed to post to [Platform]"
                Send email notification via Resend
```

### 6.4 Retry Schedule

| Attempt | Delay | Notes |
|---|---|---|
| Initial | Immediate | First attempt |
| Retry 1 | 30 seconds | Transient error recovery |
| Retry 2 | 2 minutes | Rate limit window recovery |
| Retry 3 | 10 minutes | Extended outage recovery |
| Retry 4 | 30 minutes | Final attempt |
| Final failure | — | Dead-letter queue, creator notified |

### 6.5 Real-Time Status Updates (Frontend Polling)

The frontend polls `/api/posts/{post_id}/status` every 3 seconds while the publish modal is open.

```
GET /api/posts/{post_id}/status
        │
        ▼
Query `posts` + `post_platforms` for this post_id
Verify user_id ownership (RLS enforced at DB, also checked at API)
        │
        ▼
Return:
{
  "post_id": "...",
  "overall_status": "partial",
  "platforms": {
    "instagram": { "status": "posted", "posted_at": "..." },
    "tiktok": { "status": "posting" },
    "youtube": { "status": "error", "error": "File too large for YouTube Shorts" }
  }
}
```

Polling stops when all platforms reach a terminal state (`posted` or `error`).

---

## 7. AutoDM Pipeline

### 7.1 Automation Creation

```
Creator submits AutoDM builder form
        │
        ▼
POST /api/automations
Body: {
  post_id: "uuid" | null,          // null = applies to all posts
  trigger_type: "comment",
  trigger_keyword: "link" | null,  // null = any comment triggers
  reply_message: "Here is the link! [button: Get it → url]",
  reply_comment: "Check your DMs!",
  reply_comment_variations: ["Check your DMs!", "Sent you a message!", "DM incoming!"]
}
        │
        ▼
JWT verification → extract user_id, plan_tier
        │
        ▼
Plan enforcement — keyword limits:
  Free: trigger_keyword array length must be <= 1
  Plus: multiple keywords allowed
  Pro: unlimited keywords
        │
        ▼
Validate: if post_id provided, verify user owns that post
        │
        ▼
Insert into `automations`:
  { user_id, post_id, trigger_type, trigger_keyword, reply_message,
    reply_comment, reply_comment_variations, button_text, button_url,
    status: 'active', created_at: NOW() }
        │
        ▼
If trigger_type involves Instagram:
  Verify Instagram is connected and webhook is active
  If webhook subscription lapsed → re-register (see Section 15)
        │
        ▼
Return 201: { automation_id, status: "active" }
```

### 7.2 Inbound Webhook → Comment Event Flow

```
Instagram user comments on creator's post
        │
        ▼
Meta Graph API fires webhook POST to:
  https://sociofy.bio/api/webhooks/meta
        │
        ▼
Webhook Handler (must respond HTTP 200 within 5 seconds):
        │
        ▼
STEP 1 — Signature Verification (synchronous, before anything else):
  Compute: HMAC-SHA256(raw_request_body, META_APP_SECRET)
  Compare with X-Hub-Signature-256 header
  Mismatch? → Log to abuse_events, return 200 (do not reveal rejection)
        │
        ▼
STEP 2 — Acknowledge receipt:
  Return HTTP 200 immediately
  (Meta requires response within 5 seconds or it retries)
        │
        ▼
STEP 3 — Enqueue for async processing:
  Queue AutomationEvent into webhook_queue:
  {
    platform: "instagram",
    event_type: "comment",
    post_id: meta_post_id,
    comment_id: meta_comment_id,
    comment_user_id: meta_user_id,
    comment_text: "link",
    received_at: NOW()
  }
```

### 7.3 WebhookWorker — Comment Processing

```
WebhookWorker dequeues AutomationEvent
        │
        ▼
Resolve internal post_id from meta_post_id:
  SELECT id FROM post_platforms
  WHERE platform_post_id = meta_post_id AND platform = 'instagram'
        │
  Not found? → Event logged as unmatched, no action
        │
        ▼
Insert into `automation_events`:
  { post_id, comment_id, comment_user_id, comment_text, received_at }
  ON CONFLICT (post_id, comment_id) DO NOTHING
        │
  Conflict = already processed → stop (deduplication at DB level)
        │
        ▼
Find active automation for this post:
  SELECT * FROM automations
  WHERE (post_id = ? OR post_id IS NULL)
  AND user_id = post_owner_id
  AND status = 'active'
  ORDER BY post_id NULLS LAST  -- specific post automation takes priority over all-posts
  LIMIT 1
        │
  Not found? → Update automation_events.processed = false. End.
        │
        ▼
Keyword matching (case-insensitive, exact word):
  If trigger_keyword IS NULL → always matches
  If trigger_keyword IS NOT NULL:
    LOWER(comment_text) CONTAINS LOWER(trigger_keyword) as whole word?
    No match → Update automation_events.processed = false. End.
        │
        ▼
Deduplication check:
  Has this comment_user_id already received a DM for this post_id?
  SELECT id FROM dm_jobs
  WHERE automation_id = ? AND recipient_user_id = ? AND status = 'sent'
        │
  Already DM'd → End. No duplicate.
        │
        ▼
24-hour messaging window check:
  Instagram only allows DMs to users who have interacted within 24 hours.
  (This is enforced by Instagram's API — if window is closed, API returns error)
  Pre-check: compare comment received_at against last known interaction time
        │
        ▼
If comment auto-reply is enabled:
  Select reply variation (round-robin through reply_comment_variations)
  POST to Instagram comment reply endpoint:
    /comments/{comment_id}/replies
    Body: { message: selected_variation }
        │
        ▼
Create DMJob in dm_queue:
  {
    automation_id,
    recipient_user_id: comment_user_id,
    message_text: reply_message + (plan = 'free' ? '\n\nSent via @Sociofy' : ''),
    button_text, button_url,
    priority: user_plan === 'pro' ? 10 : 1,
    created_at: NOW()
  }
        │
        ▼
Update `automation_events`.processed = true
```

### 7.4 AutoDMWorker — DM Sending

```
AutoDMWorker picks up DMJob from dm_queue (highest priority first)
        │
        ▼
Check Redis rate counters BEFORE sending:
        │
        ▼
Counter 1 — Global DM rate (all creators):
  Key: global_dm_count
  Type: Redis counter with 1-hour sliding window
  Limit: 200 DMs/hour
        │
  At limit? → Do NOT send. Requeue DMJob with 60-second delay. No DMs dropped.
        │
        ▼
Counter 2 — Per-creator DM rate:
  Key: creator_dm_count:{user_id}
  Type: Redis counter with 1-minute sliding window
  Limit: 30 DMs/minute per creator
        │
  At limit? → Do NOT send. Requeue DMJob with 10-second delay.
        │
        ▼
Counter 3 — Per-recipient deduplication (this session):
  Key: dm_dedup:{post_id}:{recipient_user_id}
  Type: Redis SET (TTL: 48 hours)
  Check: is recipient already in set?
        │
  Already in set? → Skip. This is a duplicate. Mark DMJob as 'skipped'.
        │
        ▼
Fetch social_accounts for user_id + instagram
Decrypt access_token
        │
        ▼
Build DM payload:
  {
    recipient: { id: recipient_user_id },
    messaging_type: "RESPONSE",
    message: {
      text: message_text,
      ...(button_url && {
        attachment: {
          type: "template",
          payload: {
            template_type: "button",
            text: message_text,
            buttons: [{ type: "web_url", url: button_url, title: button_text }]
          }
        }
      })
    }
  }
        │
        ▼
POST to Instagram Messaging API:
  https://graph.instagram.com/v19.0/me/messages
        │
        ▼
SUCCESS:
  Update `dm_jobs`.status = 'sent', sent_at = NOW()
  Insert into `dm_history`
  Increment Redis counters:
    INCR global_dm_count
    INCR creator_dm_count:{user_id}
    SADD dm_dedup:{post_id}:{recipient_user_id}
  Update `analytics_daily` dm_count for this user+date
        │
FAILURE:
  Log to Sentry with error details
  BullMQ handles retry (up to 3 retries for DM failures)
  After all retries: status = 'error', create notification for creator
```

---

## 8. AI Smart Captions Pipeline

### 8.1 Caption Generation Flow

```
Creator clicks "Generate Smart Captions"
        │
        ▼
POST /api/captions/generate
Body: {
  content_description: "My morning routine...",
  tone: "balanced",
  platforms: ["instagram", "tiktok", "youtube"]
}
        │
        ▼
JWT verification → extract user_id, plan_tier
        │
        ▼
Caption credit check:
  SELECT COUNT(*) FROM caption_usage
  WHERE user_id = ? AND created_at >= start_of_current_month()
        │
  Credit count = sum of (platforms per generation request):
  Free plan: 20 credits/month → COUNT >= 20? → 403: "Monthly caption limit reached"
  Plus plan: 200 credits/month → COUNT >= 200? → 403
  Pro plan: no limit
        │
        ▼
Enqueue into ai_queue:
  { user_id, content_description, tone, platforms, request_id: uuid }
        │
        ▼
Return 202: { request_id, status: "generating" }
Frontend polls /api/captions/{request_id}/status every 1 second
```

### 8.2 AIWorker — Caption Generation

```
AIWorker dequeues caption job
        │
        ▼
Build system prompt per platform:
  (stored as constants in codebase — not fetched dynamically)

  INSTAGRAM_SYSTEM: "Generate an Instagram caption. Conversational,
    emoji-rich tone. 150-300 characters. End with a call to action.
    Use 3-5 relevant hashtags."

  TIKTOK_SYSTEM: "Generate a TikTok caption. Hook-first, punchy.
    50-150 characters. Energetic and direct."

  YOUTUBE_SYSTEM: "Generate a YouTube description. Keyword-structured,
    informative. 500-1000 characters. Include timestamps if relevant.
    SEO-conscious phrasing."

  PINTEREST_SYSTEM: "Generate a Pinterest pin description. Aesthetic
    and descriptive. 200-500 characters. Focus on visual appeal
    and searchability."

  FACEBOOK_SYSTEM: "Generate a Facebook post caption. Conversational
    and friendly. 200-400 characters."

  Tone modifier appended:
    Punchy: "Keep it short, direct, and high-energy."
    Balanced: "Strike a balance between engaging and informative."
    Storytelling: "Use a narrative structure. Draw the reader in."
        │
        ▼
Build user message:
  "Content description: {content_description}"
        │
        ▼
Primary: Call OpenAI GPT-4o-mini API:
  POST https://api.openai.com/v1/chat/completions
  {
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: platform_system_prompt },
      { role: "user", content: user_message }
    ],
    max_tokens: 500,
    temperature: 0.7
  }
        │
  OpenAI failure / timeout (>10 seconds)?
  → Fallback to Gemini 2.0 Flash:
      POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent
      (equivalent prompt structure)
        │
  Both fail? → Return error response: captions generated = 0
  Frontend shows: "Caption generation temporarily unavailable. Write captions manually."
        │
        ▼
Run generation for all requested platforms in parallel (Promise.all)
        │
        ▼
Parse responses, extract caption text
        │
        ▼
Store results in Redis (short-lived cache):
  Key: captions:{request_id}
  Value: { instagram: "...", tiktok: "...", youtube: "..." }
  TTL: 3600 seconds (1 hour)
        │
        ▼
Record usage:
  INSERT into `caption_usage`: { user_id, platform_count: platforms.length, created_at: NOW() }
        │
        ▼
Update job status in Redis: { request_id, status: "complete" }
        │
Frontend polling detects completion → fetches captions → displays in UI
```

---

## 9. Analytics Pipeline

### 9.1 Nightly Batch Job

Runs at 02:00 UTC daily for all users with connected platforms.

```
Analytics Scheduler (cron: 0 2 * * *):
        │
        ▼
Query all active social_accounts:
  SELECT DISTINCT user_id, platform FROM social_accounts WHERE status = 'connected'
        │
        ▼
For each user+platform combination:
  Enqueue into analytics_queue:
    { user_id, platform, date: TODAY, priority: 1 }
```

### 9.2 AnalyticsWorker — Per-Platform Fetch

```
AnalyticsWorker dequeues analytics job
        │
        ▼
Decrypt access_token for user_id + platform
        │
        ▼
Call platform analytics endpoint:

  Instagram:
    GET /me/insights?metric=reach,impressions&period=day
    GET /me?fields=followers_count
    GET /me/media?fields=like_count,comments_count,shares_count&limit=10

  YouTube:
    GET https://www.googleapis.com/youtube/v3/channels?part=statistics&mine=true
    → fields: subscriberCount, viewCount

  TikTok:
    GET https://open.tiktokapis.com/v2/user/info/?fields=follower_count,following_count,video_count

  Pinterest:
    GET https://api.pinterest.com/v5/user_account/analytics?start_date=...&end_date=...&metric_types=IMPRESSION,ENGAGEMENT

  Facebook:
    GET /{page_id}/insights?metric=page_fans,page_impressions&period=day
        │
        ▼
Upsert into `analytics_daily`:
  ON CONFLICT (user_id, platform, date) DO UPDATE
  SET followers = excluded.followers,
      reach = excluded.reach,
      engagement_count = excluded.engagement_count
        │
        ▼
Rate limit awareness:
  If platform returns 429 → exponential backoff: 30s, 2min, 10min
  Track: analytics_api_calls:{platform}:{date} in Redis
  Stay within platform-published daily quota limits
```

### 9.3 Manual Refresh

```
Creator clicks "Refresh analytics"
        │
        ▼
GET /api/analytics/refresh
        │
        ▼
Check Redis:
  Key: analytics_refresh:{user_id}
  TTL: 30 minutes
        │
  Key exists? → 429: "You can refresh once every 30 minutes."
        │
  Key does not exist:
        ▼
Set Redis key: analytics_refresh:{user_id} (TTL: 1800s)
        │
        ▼
Enqueue high-priority analytics jobs for this user on all connected platforms:
  { user_id, platform, date: TODAY, priority: 10 }  // priority=10 = process first
        │
        ▼
Return 202: { message: "Analytics refresh queued. Data will update shortly." }
```

---

## 10. Link-in-Bio System

### 10.1 Username Claim

```
POST /api/bio/claim
Body: { username: "creatorname" }
        │
        ▼
Validate username:
  - Length: 3–30 characters
  - Pattern: /^[a-zA-Z0-9_]+$/ (alphanumeric + underscore only)
  - Not in reserved_usernames list: ['admin', 'api', 'settings', 'support',
    'login', 'signup', 'pricing', 'dashboard', 'help', 'about', 'terms',
    'privacy', 'blog', 'docs', 'status', 'connect']
        │
        ▼
Check availability:
  SELECT id FROM bio_pages WHERE username = LOWER(username)
        │
  Taken? → 409: { error: "username_taken", message: "Already taken. Try another." }
        │
  Available:
        ▼
INSERT into `bio_pages`:
  { user_id, username: LOWER(username), links: '[]', branding_enabled: true }
        │
        ▼
Return 201: { username, url: "https://sociofy.bio/@username" }
```

### 10.2 Link Management

```
Add link:
POST /api/bio/links
Body: { title, url, position }
        │
        ▼
Validate URL (must be valid https:// URL)
        │
        ▼
UPDATE bio_pages SET links = links || [{ id: uuid, title, url, position, active: true }]
WHERE user_id = ?
        │
        ▼
Return 200: { link_id, links: [...all links] }

Reorder links:
PATCH /api/bio/links/reorder
Body: { link_ids: ["id1", "id2", "id3"] }  // new order
        │
Update position field on each link in JSONB array

Delete link:
DELETE /api/bio/links/{link_id}
        │
Remove from JSONB array where link.id = link_id
```

### 10.3 Public Bio Page Serving

`sociofy.bio/@username` is a publicly accessible Next.js page (no auth required).

```
GET sociofy.bio/@username (or sociofy.bio/username)
        │
        ▼
Next.js: getStaticProps with ISR (Incremental Static Regeneration)
  Revalidate: 60 seconds
  (Pages are cached at CDN edge — instant load, fresh data within 60s)
        │
        ▼
Query bio_pages WHERE username = ? AND user_id.status != 'deleted'
        │
        ▼
Return page with:
  - Creator name and avatar
  - All active links in order
  - If branding_enabled = true: "Powered by Sociofy" footer
  - If branding_enabled = false (Plus/Pro): no footer
        │
        ▼
Page is SEO-indexed via Next.js metadata:
  title: "{creator_name} | Links"
  og:title, og:description generated from creator profile
```

---

## 11. Queue Architecture — BullMQ

### 11.1 Queue Definitions

All queues are managed by BullMQ with Upstash Redis as the backing store.

| Queue Name | Worker | Concurrency | Priority Support | Max Retries |
|---|---|---|---|---|
| `posting_queue` | PostWorker | 10 concurrent | Yes (1–10) | 4 |
| `dm_queue` | AutoDMWorker | 5 concurrent | Yes (1–10) | 3 |
| `ai_queue` | AIWorker | 20 concurrent | No | 2 |
| `analytics_queue` | AnalyticsWorker | 3 concurrent | Yes | 3 |
| `webhook_queue` | WebhookWorker | 50 concurrent | No | 2 |
| `notification_queue` | NotificationWorker | 10 concurrent | No | 3 |
| `dead_letter_queue` | Manual review | — | — | 0 |

### 11.2 Job Priority Lanes

```
Priority values (BullMQ: lower number = higher priority):
  Pro plan jobs:   priority = 1  (processed first)
  Plus plan jobs:  priority = 5
  Free plan jobs:  priority = 10 (processed last)

Under normal load: all jobs process within seconds.
Under heavy load (many concurrent publishes):
  Pro jobs: near-instant (~1s delay)
  Plus jobs: short wait (~5s delay)
  Free jobs: may wait up to 30s
```

### 11.3 Dead Letter Queue Handling

```
Job exhausts all retries
        │
        ▼
BullMQ moves job to dead_letter_queue automatically
        │
        ▼
Dead Letter Observer (runs every 5 minutes):
  Query dead_letter_queue for new entries
        │
        ▼
For each dead job:
  - Log full job data to Sentry with context
  - Determine job type and creator impact:
    - PostJob → update post_platforms.status = 'error', notify creator
    - DMJob → update dm_jobs.status = 'error', create notification
    - AnalyticsJob → log failure, no creator notification (retry at next nightly batch)
  - Record in `abuse_events` if pattern detected (e.g., repeated token failures)
        │
        ▼
Prometheus metric: dead_letter_queue_depth incremented
Grafana alert fires if depth > 50 (engineering team notified)
        │
        ▼
Dead letter jobs retained for 7 days for manual review and replay
```

### 11.4 Why BullMQ Over Cron

Naive cron jobs create a critical problem: if a worker crashes and restarts mid-execution, the cron fires again and double-publishes the post. BullMQ uses atomic Redis operations (`ZADD`, `ZPOPMIN`) to ensure each job is picked up by exactly one worker exactly once. The job is only removed from the queue after the worker explicitly calls `job.moveToCompleted()` or `job.moveToFailed()`. A crashed worker leaves the job in an active state — BullMQ's stall detection reclaims it and requeues after a configurable lock duration (default: 30 seconds).

---

## 12. Rate Limiting — Complete Reference

Rate limiting in Sociofy operates at five distinct layers. Each layer is independent and enforces different concerns.

### 12.1 Layer 1 — Cloudflare DDoS & Network Layer

**Enforced by:** Cloudflare (free tier)

| Limit | Scope | Action |
|---|---|---|
| Volumetric DDoS protection | All traffic to sociofy.bio | Cloudflare mitigates automatically |
| Bot detection (basic) | All traffic | Cloudflare challenges suspicious IPs |
| SSL/TLS termination | All traffic | HTTPS enforced, HTTP redirected |

No configuration required beyond enabling Cloudflare proxying.

---

### 12.2 Layer 2 — API Layer Rate Limiting

**Enforced by:** Custom middleware in Next.js API routes using Upstash Redis

**Implementation:**
```javascript
// Sliding window algorithm
async function rateLimitMiddleware(req, res, next) {
  const identifier = `${req.user?.id || req.ip}:${req.path}`
  const window = 60  // 1 minute
  const limit = getRateLimitForPath(req.path)

  const count = await redis.incr(`ratelimit:${identifier}`)
  if (count === 1) await redis.expire(`ratelimit:${identifier}`, window)

  if (count > limit) {
    res.setHeader('Retry-After', window)
    res.setHeader('X-RateLimit-Limit', limit)
    res.setHeader('X-RateLimit-Remaining', 0)
    return res.status(429).json({
      error: 'rate_limit_exceeded',
      message: 'Too many requests. Please try again later.',
      retry_after: window
    })
  }

  res.setHeader('X-RateLimit-Limit', limit)
  res.setHeader('X-RateLimit-Remaining', limit - count)
  next()
}
```

**Limits by endpoint:**

| Endpoint | Identifier | Limit | Window |
|---|---|---|---|
| All API endpoints (default) | user_id | 100 requests | 1 minute |
| `POST /api/auth/login` | IP address | 5 attempts | 1 minute |
| `POST /api/auth/signup` | IP address | 10 attempts | 1 hour |
| `POST /api/auth/otp/verify` | IP address | 10 attempts | 15 minutes |
| `POST /api/auth/otp/resend` | phone_number | 3 attempts | 10 minutes |
| `POST /api/posts/publish` | user_id | 20 requests | 1 minute |
| `POST /api/captions/generate` | user_id | 30 requests | 1 minute |
| `POST /api/media/presign` | user_id | 20 requests | 1 minute |
| `GET /api/analytics/refresh` | user_id | 1 request | 30 minutes |
| `POST /api/automations` | user_id | 20 requests | 1 minute |
| `POST /api/bio/claim` | user_id | 5 attempts | 1 hour |
| `GET /api/bio/check-username` | IP address | 60 requests | 1 minute |
| `POST /api/webhooks/meta` | IP address | 1000 requests | 1 minute |

**Response headers on all rate-limited endpoints:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 47
X-RateLimit-Reset: 1700000060
Retry-After: 30  (only on 429 responses)
```

---

### 12.3 Layer 3 — Instagram AutoDM Rate Limits

**Enforced by:** AutoDMWorker checking Upstash Redis counters before every send

**These limits exist to stay within Meta's published API policies. Violating them risks creator account suspension.**

| Limit | Key | Scope | Window | Action When Exceeded |
|---|---|---|---|---|
| 200 DMs / hour | `global_dm_count` | All creators on Sociofy | 1 hour | Requeue DMJob with 60s delay |
| 30 DMs / minute | `creator_dm_count:{user_id}` | Per creator | 1 minute | Requeue DMJob with 10s delay |
| 1 DM per commenter per post | `dm_dedup:{post_id}:{recipient_id}` | Per post+recipient | 48 hours | Skip job, mark as duplicate |
| 24-hour messaging window | Enforced by Instagram API | Per recipient | 24 hours from last interaction | API rejects send, job marked failed |

**Counter implementation:**
```javascript
// Sliding window using Redis sorted sets (more accurate than simple INCR)
async function checkDMRateLimit(userId) {
  const now = Date.now()
  const hourAgo = now - 3600000
  const minuteAgo = now - 60000

  // Global hourly limit
  await redis.zremrangebyscore('global_dm_window', 0, hourAgo)
  const globalCount = await redis.zcard('global_dm_window')
  if (globalCount >= 200) return { allowed: false, reason: 'global_hourly', retryAfter: 60 }

  // Per-creator minute limit
  const creatorKey = `creator_dm_window:${userId}`
  await redis.zremrangebyscore(creatorKey, 0, minuteAgo)
  const creatorCount = await redis.zcard(creatorKey)
  if (creatorCount >= 30) return { allowed: false, reason: 'creator_minute', retryAfter: 10 }

  return { allowed: true }
}

// After successful DM send:
async function recordDMSent(userId) {
  const now = Date.now()
  const member = `${now}:${crypto.randomUUID()}`  // unique member per send
  await redis.zadd('global_dm_window', now, member)
  await redis.expire('global_dm_window', 3700)  // slightly over 1 hour
  await redis.zadd(`creator_dm_window:${userId}`, now, member)
  await redis.expire(`creator_dm_window:${userId}`, 70)  // slightly over 1 minute
}
```

---

### 12.4 Layer 4 — Platform API Rate Limits (Outbound)

**Enforced by:** Workers tracking their own API call counts against published platform limits

| Platform | Limit | Window | Tracking Method |
|---|---|---|---|
| Instagram Graph API | 200 calls / hour per token | 1 hour per user token | Per-token Redis counter |
| YouTube Data API | 10,000 units / day (quota) | 24 hours | Tracked in Redis: `yt_quota:{date}` |
| TikTok | 1,000 calls / day per app | 24 hours | Redis counter: `tt_calls:{date}` |
| Pinterest | 1,000 calls / hour | 1 hour | Per-token counter |
| Facebook Graph API | 200 calls / hour per token | 1 hour per user token | Per-token counter |

**Behaviour when approaching platform limits:**
- At 80% of limit: log warning to Prometheus, slow down call frequency
- At 95% of limit: stop non-critical API calls (analytics reads), continue critical ones (publishing)
- At 100%: pause worker for that platform, requeue jobs with appropriate delay

---

### 12.5 Layer 5 — Business Logic Limits

**Enforced by:** Plan enforcement middleware in the API layer

| Limit | Free Plan | Plus Plan | Pro Plan | Enforcement Point |
|---|---|---|---|---|
| Posts per month | 12 | 60 | Unlimited | `POST /api/posts/publish` |
| AI caption credits/month | 20 | 200 | Unlimited | `POST /api/captions/generate` |
| AutoDM watermark | Required | Optional | None | DMJob construction |
| AutoDMs per month | 10,000 | 25,000 | Unlimited | Monthly counter in `analytics_daily` |
| Link-in-bio branding | "Powered by Sociofy" | Removable | Removable | Bio page render |
| Queue priority | Standard (10) | Elevated (5) | Highest (1) | Job creation |
| Analytics window | 7-day only | 7 + 30-day | 7 + 30-day + advanced | Analytics query |
| Platform connections | Unlimited | Unlimited | Unlimited | No enforcement needed |
| Keyword triggers per automation | 1 | Multiple | Unlimited | `POST /api/automations` |

---

## 13. Plan Enforcement Layer

### 13.1 Monthly Counter Logic

```javascript
function getMonthStart() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0)
}

async function getMonthlyPostCount(userId) {
  const { count } = await supabase
    .from('posts')
    .select('id', { count: 'exact' })
    .eq('user_id', userId)
    .gte('created_at', getMonthStart().toISOString())
    .not('status', 'eq', 'failed')  // failed posts do not count against quota
  return count
}

async function checkPostLimit(userId, planTier) {
  const limits = { free: 12, plus: 60, pro: Infinity }
  const limit = limits[planTier]
  if (limit === Infinity) return { allowed: true }

  const count = await getMonthlyPostCount(userId)
  if (count >= limit) {
    return {
      allowed: false,
      count,
      limit,
      resets_at: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1)
    }
  }
  return { allowed: true, count, limit, remaining: limit - count }
}
```

### 13.2 Plan Check Middleware

Applied on all plan-gated API routes:

```javascript
async function planEnforcementMiddleware(req, res, next) {
  const { user_id, plan_tier } = req.user

  // Re-fetch plan tier from DB on sensitive actions (don't trust JWT alone — it could be stale)
  if (req.path.includes('/publish') || req.path.includes('/automations')) {
    const { data: user } = await supabase
      .from('users')
      .select('plan_tier')
      .eq('id', user_id)
      .single()
    req.user.plan_tier = user.plan_tier  // use fresh DB value
  }

  next()
}
```

**Why re-fetch from DB on publish/automation?** The JWT is valid for 7 days. If a creator downgrades their plan (cancels Pro, reverts to Free), their JWT still says `plan_tier: pro` for up to 7 days. Re-fetching on critical actions ensures limits are enforced immediately after plan changes.

### 13.3 Upgrade Prompt Triggers

When plan enforcement blocks an action, the API returns a structured error:

```json
{
  "error": "plan_limit_exceeded",
  "message": "You've used all 12 posts this month.",
  "limit_type": "monthly_posts",
  "current_count": 12,
  "limit": 12,
  "resets_at": "2026-04-01T00:00:00Z",
  "upgrade_available": true,
  "upgrade_url": "/settings/billing"
}
```

The frontend renders this as a contextual upgrade prompt (not a modal blocker).

---

## 14. Payment Processing Pipeline

### 14.1 Payment Routing Logic

```javascript
function getPaymentProvider(billingCountry, cardIssuingCountry) {
  const indianIndicators = ['IN']

  if (indianIndicators.includes(billingCountry) ||
      indianIndicators.includes(cardIssuingCountry)) {
    return 'razorpay'
  }
  return 'stripe'
}
```

### 14.2 Stripe Checkout Flow (Global)

```
Creator clicks "Upgrade to Pro"
        │
        ▼
POST /api/billing/checkout
Body: { plan: "pro", provider: "stripe" }
        │
        ▼
Create Stripe Checkout Session:
  stripe.checkout.sessions.create({
    customer_email: user.email,
    line_items: [{ price: STRIPE_PRO_PRICE_ID, quantity: 1 }],
    mode: 'subscription',
    success_url: 'https://sociofy.bio/dashboard?upgraded=true',
    cancel_url: 'https://sociofy.bio/pricing',
    metadata: { user_id: req.user.id }
  })
        │
        ▼
Return: { checkout_url }
        │
Frontend redirects creator to Stripe-hosted checkout
        │
Creator enters card details on Stripe's page (PCI compliant — no card data touches Sociofy)
        │
        ▼
Payment succeeds
        │
Stripe sends webhook: checkout.session.completed
        │
        ▼
/api/webhooks/stripe receives event
Verify Stripe webhook signature (Stripe-Signature header)
        │
        ▼
Extract user_id from session.metadata
        │
        ▼
Update `users`.plan_tier = 'pro'
Update `users`.stripe_customer_id = session.customer
Update `users`.stripe_subscription_id = session.subscription
        │
        ▼
Create notification: "You're now on the Pro plan!"
Send confirmation email via Resend
        │
        ▼
Return 200 to Stripe (within 5 seconds to prevent retry)
```

### 14.3 Razorpay Flow (India)

```
Creator clicks "Upgrade to Pro" (Indian user)
        │
        ▼
POST /api/billing/checkout
Body: { plan: "pro", provider: "razorpay" }
        │
        ▼
Create Razorpay Order:
  razorpay.orders.create({
    amount: 124900,  // amount in paise (INR 1249.00 = ~$14.99 USD)
    currency: 'INR',
    receipt: `order_${user_id}_${Date.now()}`,
    notes: { user_id }
  })
        │
        ▼
Return: { order_id, amount, currency, key_id: RAZORPAY_KEY_ID }
        │
Frontend renders Razorpay checkout modal (embedded, not redirect)
Creator completes payment (UPI / card / netbanking)
        │
        ▼
Razorpay calls payment.captured webhook
        │
        ▼
/api/webhooks/razorpay receives event
Verify Razorpay webhook signature (X-Razorpay-Signature header)
        │
        ▼
Extract user_id from order.notes
Update plan, create notification, send email
(same as Stripe success flow above)
```

### 14.4 Subscription Cancellation & Downgrade

```
Creator cancels subscription (Settings → Billing → Cancel)
        │
        ▼
POST /api/billing/cancel
        │
        ▼
Cancel in payment provider (Stripe: cancel at period end | Razorpay: cancel subscription)
        │
        ▼
Do NOT change plan_tier immediately
Set `users`.subscription_ends_at = current_period_end
        │
        ▼
At period end: Stripe sends customer.subscription.deleted webhook
        │
        ▼
Update `users`.plan_tier = 'free'
Clear subscription fields
Create notification: "Your Pro plan has ended. You're now on the Free plan."
Send email
```

### 14.5 Payment Failure Handling

```
Stripe: invoice.payment_failed webhook received
        │
        ▼
Log to Sentry
Create notification: "Payment failed. Please update your payment method."
Send email with link to update card
        │
        ▼
Stripe retries automatically (3 attempts over 7 days — configurable in Stripe dashboard)
        │
If all retries fail: Stripe sends customer.subscription.deleted
        │
Update plan_tier = 'free'
Create notification + email
```

---

## 15. Webhook Handling — Inbound

### 15.1 Meta Webhook Registration

When a creator connects their Instagram account, Sociofy must register a webhook subscription to receive comment events.

```
POST https://graph.facebook.com/v19.0/{app_id}/subscriptions
{
  object: "instagram",
  callback_url: "https://sociofy.bio/api/webhooks/meta",
  fields: ["comments", "messages", "story_replies", "live_comments"],
  verify_token: META_WEBHOOK_VERIFY_TOKEN,
  access_token: "{app_id}|{app_secret}"
}
```

**Meta verifies the endpoint with a GET request before registering:**
```
GET /api/webhooks/meta
  ?hub.mode=subscribe
  &hub.verify_token={verify_token}
  &hub.challenge={random_string}
        │
        ▼
API verifies hub.verify_token === META_WEBHOOK_VERIFY_TOKEN
Responds with hub.challenge value (plain text, 200 status)
```

**Webhook subscription health monitoring:**
- Background job runs every 24 hours
- Checks each creator's subscription is still active
- Re-registers if subscription has lapsed (common after app redeployments)

### 15.2 Webhook Event Types Handled

| Event | Source | Handler |
|---|---|---|
| `comments` on Instagram post | Meta Graph | AutoDM pipeline (Section 7.2) |
| `messages` to creator | Meta Graph | AutoDM pipeline (incoming DM trigger) |
| `story_replies` | Meta Graph | AutoDM pipeline |
| `live_comments` | Meta Graph | AutoDM pipeline |
| `checkout.session.completed` | Stripe | Plan upgrade (Section 14.2) |
| `invoice.payment_failed` | Stripe | Payment failure (Section 14.5) |
| `customer.subscription.deleted` | Stripe | Downgrade to free (Section 14.4) |
| `payment.captured` | Razorpay | Plan upgrade (Section 14.3) |
| `subscription.cancelled` | Razorpay | Downgrade to free |

### 15.3 Webhook Security — All Platforms

```
Every inbound webhook endpoint follows this pattern:

1. Read raw request body (before JSON parsing)
2. Compute expected signature using shared secret
3. Compare with signature header (constant-time comparison to prevent timing attacks)
4. Reject immediately on mismatch — do not process, do not log payload contents
5. Return HTTP 200 regardless (returning 4xx causes the sender to retry repeatedly)
6. Log rejection to abuse_events: { source, reason: 'invalid_signature', ip, timestamp }

Meta: HMAC-SHA256(raw_body, META_APP_SECRET) vs X-Hub-Signature-256
Stripe: Stripe-Signature header verification using stripe.webhooks.constructEvent()
Razorpay: HMAC-SHA256(order_id + "|" + payment_id, RAZORPAY_WEBHOOK_SECRET) vs X-Razorpay-Signature
```

---

## 16. Notification System

### 16.1 Notification Types & Delivery

| Notification Type | Trigger | In-App | Email | Priority |
|---|---|---|---|---|
| `post_success` | All platforms post successfully | ✓ | — | Low |
| `post_partial` | Some platforms fail | ✓ | ✓ | Medium |
| `post_failed` | All platforms fail | ✓ | ✓ | High |
| `token_expired` | OAuth token expires or revoked | ✓ | ✓ | High |
| `autodm_error` | DM failed to send | ✓ | — | Low |
| `platform_api_down` | Spike in API failures detected | ✓ | — | Medium |
| `plan_limit_approaching` | At 80% of monthly limit | ✓ | — | Low |
| `plan_limit_reached` | At 100% of monthly limit | ✓ | — | Medium |
| `upgrade_success` | Payment processed | ✓ | ✓ | High |
| `payment_failed` | Subscription payment fails | ✓ | ✓ | High |
| `subscription_ended` | Plan reverted to Free | ✓ | ✓ | High |

### 16.2 Notification Pipeline

```
Any system event triggers notification creation
        │
        ▼
INSERT into `notifications`:
  { user_id, type, title, body, metadata (JSONB), read: false, created_at: NOW() }
        │
        ▼
Enqueue into notification_queue:
  { notification_id, user_id, type, delivery_channels: ['in_app', 'email'] }
        │
        ▼
NotificationWorker dequeues job:

  In-app:
    Notification already in DB — frontend polls /api/notifications every 30s
    Alternatively: Supabase Realtime subscription pushes to frontend instantly

  Email (if required):
    Call Resend API:
      POST https://api.resend.com/emails
      {
        from: "Sociofy <notifications@sociofy.bio>",
        to: user.email,
        subject: template_subject,
        html: rendered_template
      }
```

### 16.3 Notification Read/Clear

```
GET /api/notifications
  Returns: all notifications for user, newest first, limit 50

PATCH /api/notifications/{id}/read
  UPDATE notifications SET read = true WHERE id = ? AND user_id = ?

PATCH /api/notifications/read-all
  UPDATE notifications SET read = true WHERE user_id = ?

DELETE /api/notifications/{id}
  DELETE FROM notifications WHERE id = ? AND user_id = ?
```

---

## 17. Error Handling & Recovery

### 17.1 Error Classification

| Class | Examples | Action |
|---|---|---|
| **Client errors (4xx)** | Invalid input, missing field, auth failure | Return structured error, do not retry |
| **Platform auth errors** | 401 from Instagram, token revoked | Mark token expired, notify creator, do not retry |
| **Platform rate limit (429)** | Hit platform API limit | Exponential backoff retry |
| **Platform server errors (5xx)** | Platform outage | Retry per schedule (30s, 2m, 10m, 30m) |
| **Network timeouts** | R2 fetch times out, platform unreachable | Retry per schedule |
| **Internal errors** | Database error, worker crash | Sentry alert, job reclaimed by BullMQ |
| **Permanent failures** | File deleted from R2 before publish | Dead letter queue, creator notified |

### 17.2 Structured Error Response Format

All API errors return this format:

```json
{
  "error": "error_code_snake_case",
  "message": "Human-readable description for the creator",
  "details": {
    "field": "specific field if validation error",
    "platform": "instagram (if platform-specific)"
  },
  "request_id": "uuid (for Sentry cross-referencing)"
}
```

### 17.3 Graceful Degradation Rules

| Failure | Behaviour |
|---|---|
| Instagram API down | Pause Instagram jobs. YouTube, TikTok, Pinterest continue normally. |
| OpenAI API down | Route to Gemini 2.0 Flash automatically. |
| Gemini API down | Both AI providers down → disable Generate button, allow manual captions. |
| Upstash Redis unavailable | Rate limiting falls back to in-memory counters (per Vercel instance). DM rate limits become best-effort. |
| Supabase primary unavailable | Serve read requests from read replica if configured. Write operations fail gracefully with retry. |
| R2 unavailable | Block publish initiation (cannot generate presigned URL). Show maintenance message. |
| Analytics fetch fails | Serve stale data from last successful fetch. Show "Data as of [timestamp]" label. |

### 17.4 Worker Crash Recovery

BullMQ implements stall detection:

```
Worker picks up job → locks it in Redis with TTL (default: 30s)
Worker must renew lock every 15s while processing
        │
If worker crashes mid-job:
  Lock TTL expires after 30s
        │
BullMQ's lock repair cron runs every 5s:
  Detects expired locks
  Moves job back to waiting state
        │
Another worker picks up the job
        │
Job is retried from the beginning
(Workers must be idempotent — running twice must not double-publish)
```

**Idempotency guarantee for publishing:**
```
PostWorker checks before calling platform API:
  SELECT platform_post_id FROM post_platforms WHERE id = post_platform_id
  If platform_post_id IS NOT NULL → post already published → skip API call, mark success
```

---

## 18. Database Schema & Data Integrity

### 18.1 Core Tables (Complete)

```sql
-- Users
CREATE TABLE users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email             VARCHAR(255) UNIQUE NOT NULL,
  password_hash     VARCHAR(255),             -- NULL for Google OAuth users
  name              VARCHAR(255) NOT NULL,
  niche             VARCHAR(255),
  plan_tier         ENUM('free', 'plus', 'pro') NOT NULL DEFAULT 'free',
  two_fa_enabled    BOOLEAN NOT NULL DEFAULT false,
  phone_number      VARCHAR(20),
  referral_code     VARCHAR(20) UNIQUE,
  referred_by       UUID REFERENCES users(id),
  join_date         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  stripe_customer_id        VARCHAR(255),
  stripe_subscription_id    VARCHAR(255),
  subscription_ends_at      TIMESTAMPTZ,
  sessions_invalidated_at   TIMESTAMPTZ,       -- for logout-all-devices
  status            ENUM('active', 'deleted') NOT NULL DEFAULT 'active',
  deleted_at        TIMESTAMPTZ,
  promo_active      BOOLEAN,                   -- reserved
  promo_claimed_at  TIMESTAMPTZ                -- reserved
);

-- Social Accounts (platform connections)
CREATE TABLE social_accounts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform          ENUM('instagram', 'facebook', 'youtube', 'tiktok', 'pinterest', 'linkedin') NOT NULL,
  platform_user_id  VARCHAR(255) NOT NULL,
  access_token_enc  TEXT NOT NULL,             -- AES-256-GCM encrypted
  access_token_iv   VARCHAR(64) NOT NULL,      -- IV for decryption
  refresh_token_enc TEXT,
  refresh_token_iv  VARCHAR(64),
  token_expires_at  TIMESTAMPTZ,
  status            ENUM('connected', 'expired', 'disconnected') NOT NULL DEFAULT 'connected',
  connected_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, platform)                    -- one connection per platform per user
);

-- Posts
CREATE TABLE posts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_text    TEXT,                        -- caption context from creator
  media_url       TEXT NOT NULL,               -- R2 object key
  media_type      ENUM('video', 'image') NOT NULL,
  scheduled_time  TIMESTAMPTZ,                 -- NULL = immediate publish
  status          ENUM('draft', 'scheduled', 'completed', 'partial', 'failed') NOT NULL DEFAULT 'scheduled',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Post Platforms (per-platform publish status)
CREATE TABLE post_platforms (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id             UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  platform            ENUM('instagram', 'facebook', 'youtube', 'tiktok', 'pinterest') NOT NULL,
  generated_caption   TEXT,
  platform_post_id    VARCHAR(255),            -- set after successful publish
  status              ENUM('pending', 'posting', 'posted', 'error') NOT NULL DEFAULT 'pending',
  error_message       TEXT,
  posted_at           TIMESTAMPTZ
);

-- Automations
CREATE TABLE automations (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id                     UUID REFERENCES posts(id) ON DELETE SET NULL,  -- NULL = all posts
  trigger_type                ENUM('comment', 'story_reply', 'incoming_dm', 'live_comment') NOT NULL,
  trigger_keywords            VARCHAR(100)[],  -- array of keywords (NULL = any comment)
  reply_message               TEXT NOT NULL,
  reply_comment               TEXT,
  reply_comment_variations    TEXT[],
  button_text                 VARCHAR(100),
  button_url                  TEXT,
  status                      ENUM('active', 'paused', 'stopped') NOT NULL DEFAULT 'active',
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automation Events (every incoming comment/trigger)
CREATE TABLE automation_events (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id     UUID REFERENCES automations(id) ON DELETE SET NULL,
  post_id           UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  comment_id        VARCHAR(255) NOT NULL,     -- platform-assigned ID
  comment_user_id   VARCHAR(255) NOT NULL,
  comment_text      TEXT,
  received_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed         BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(post_id, comment_id)                  -- deduplication enforced at DB level
);

-- DM Jobs (queued DMs awaiting send)
CREATE TABLE dm_jobs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id     UUID NOT NULL REFERENCES automations(id) ON DELETE CASCADE,
  recipient_user_id VARCHAR(255) NOT NULL,
  message_text      TEXT NOT NULL,
  button_text       VARCHAR(100),
  button_url        TEXT,
  status            ENUM('queued', 'sent', 'error', 'skipped') NOT NULL DEFAULT 'queued',
  priority          INTEGER NOT NULL DEFAULT 1,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at           TIMESTAMPTZ
);

-- DM History (permanent record)
CREATE TABLE dm_history (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id         UUID REFERENCES automations(id) ON DELETE SET NULL,
  recipient_user_id     VARCHAR(255) NOT NULL,
  message_text          TEXT NOT NULL,
  platform_message_id   VARCHAR(255),
  sent_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Analytics Daily
CREATE TABLE analytics_daily (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform          ENUM('instagram', 'facebook', 'youtube', 'tiktok', 'pinterest', 'linkedin') NOT NULL,
  date              DATE NOT NULL,
  followers         INTEGER,
  reach             INTEGER,
  engagement_count  INTEGER,
  UNIQUE(user_id, platform, date)
);

-- Bio Pages
CREATE TABLE bio_pages (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  username          VARCHAR(30) UNIQUE NOT NULL,
  links             JSONB NOT NULL DEFAULT '[]',
  branding_enabled  BOOLEAN NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Caption Usage (monthly credit tracking)
CREATE TABLE caption_usage (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform_count  INTEGER NOT NULL,            -- how many platforms in this generation
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications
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

-- Session Logs
CREATE TABLE session_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device      VARCHAR(255),
  ip_address  INET,
  user_agent  TEXT,
  login_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  active      BOOLEAN NOT NULL DEFAULT true
);

-- Abuse Events
CREATE TABLE abuse_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  event_type  VARCHAR(100) NOT NULL,
  detail      JSONB,
  ip_address  INET,
  flagged_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 18.2 Indexes

```sql
-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_referral_code ON users(referral_code);
CREATE INDEX idx_users_plan_tier ON users(plan_tier);

-- Social accounts
CREATE INDEX idx_social_accounts_user_id ON social_accounts(user_id);
CREATE INDEX idx_social_accounts_status ON social_accounts(status);
CREATE INDEX idx_social_accounts_token_expires ON social_accounts(token_expires_at)
  WHERE status = 'connected';  -- partial index — only check connected accounts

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

-- Automation events (high volume — index carefully)
CREATE UNIQUE INDEX idx_automation_events_dedup ON automation_events(post_id, comment_id);
CREATE INDEX idx_automation_events_received_at ON automation_events(received_at DESC);

-- DM jobs
CREATE INDEX idx_dm_jobs_status_priority ON dm_jobs(status, priority DESC)
  WHERE status = 'queued';

-- Analytics daily
CREATE UNIQUE INDEX idx_analytics_daily_unique ON analytics_daily(user_id, platform, date);
CREATE INDEX idx_analytics_daily_user_date ON analytics_daily(user_id, date DESC);

-- Caption usage (monthly rollup)
CREATE INDEX idx_caption_usage_user_month ON caption_usage(user_id, created_at DESC);

-- Notifications
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read, created_at DESC);

-- Bio pages
CREATE UNIQUE INDEX idx_bio_pages_username ON bio_pages(username);
```

### 18.3 Row-Level Security (Supabase RLS)

RLS is enabled on all tables. Creators can only access their own data.

```sql
-- Enable RLS on all tables
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;
-- (repeat for all tables)

-- Policy: users can only SELECT/INSERT/UPDATE/DELETE their own rows
CREATE POLICY "Users access own data" ON posts
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Users access own social accounts" ON social_accounts
  FOR ALL USING (user_id = auth.uid());

-- Bio pages are readable by anyone (public pages), writable only by owner
CREATE POLICY "Bio pages public read" ON bio_pages
  FOR SELECT USING (true);  -- anyone can read

CREATE POLICY "Bio pages owner write" ON bio_pages
  FOR ALL USING (user_id = auth.uid());
```

### 18.4 Data Retention & Archival

| Table | Retention | Policy |
|---|---|---|
| `automation_events` | 12 months | Archive/purge records older than 12 months. High volume — must be managed. |
| `dm_history` | 12 months | Same — grows rapidly with active automations. |
| `session_logs` | 90 days | Purge automatically after 90 days. |
| `abuse_events` | 24 months | Retain longer for security investigation purposes. |
| `notifications` | 30 days | Auto-purge read notifications older than 30 days. |
| `analytics_daily` | 24 months | Keep 24 months for trend analysis. Aggregate older data. |
| `posts` / `post_platforms` | Indefinite | Never auto-purge — creator's permanent record. |
| `caption_usage` | 13 months | Keep 13 months (covers one full year + rollover month). |

---

## 19. Security Layer

### 19.1 Secrets Management

No credentials, API keys, or secrets are ever stored in:
- Source code
- `.env` files committed to version control
- Environment variables visible in CI/CD logs

All secrets are stored in:
- Vercel Environment Variables (encrypted at rest, injected at runtime)
- Supabase Vault (for database-level secrets)
- A dedicated secrets manager (e.g., Doppler or Infisical) as single source of truth

**Required secrets:**
```
APP_JWT_SECRET                 — JWT signing key (256-bit random)
ENCRYPTION_KEY                 — AES-256 key for OAuth token encryption
META_APP_SECRET                — Meta webhook signature verification
META_WEBHOOK_VERIFY_TOKEN      — Meta webhook registration
OPENAI_API_KEY                 — GPT-4o-mini
GEMINI_API_KEY                 — Gemini 2.0 Flash fallback
STRIPE_SECRET_KEY              — Stripe API
STRIPE_WEBHOOK_SECRET          — Stripe webhook signature
RAZORPAY_KEY_SECRET            — Razorpay API
RAZORPAY_WEBHOOK_SECRET        — Razorpay webhook signature
RESEND_API_KEY                 — Transactional email
UPSTASH_REDIS_URL              — Queue + rate limiting Redis
UPSTASH_REDIS_TOKEN            — Redis auth
CLOUDFLARE_R2_ACCESS_KEY_ID    — R2 access
CLOUDFLARE_R2_SECRET_KEY       — R2 access
SUPABASE_SERVICE_ROLE_KEY      — Server-side DB access (bypasses RLS for workers)
```

### 19.2 Encryption Details

**OAuth tokens (AES-256-GCM):**
```javascript
const algorithm = 'aes-256-gcm'
const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex')  // 32 bytes

function encrypt(plaintext) {
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(algorithm, key, iv)
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()
  return {
    encrypted: encrypted.toString('base64'),
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  }
}

function decrypt(encryptedData, iv, authTag) {
  const decipher = crypto.createDecipheriv(algorithm, key, Buffer.from(iv, 'hex'))
  decipher.setAuthTag(Buffer.from(authTag, 'hex'))
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedData, 'base64')),
    decipher.final()
  ])
  return decrypted.toString('utf8')
}
```

**Passwords (bcrypt):**
```javascript
const BCRYPT_ROUNDS = 12  // ~300ms per hash on modern hardware
const hash = await bcrypt.hash(password, BCRYPT_ROUNDS)
const match = await bcrypt.compare(submitted, hash)
```

### 19.3 Content Security Policy

Applied on all Next.js responses via `next.config.js`:

```javascript
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com https://checkout.razorpay.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https://graph.instagram.com https://i.ytimg.com;
  connect-src 'self' https://api.openai.com https://generativelanguage.googleapis.com
    wss://*.supabase.co https://*.supabase.co;
  frame-src https://js.stripe.com https://checkout.razorpay.com;
  font-src 'self';
`
```

### 19.4 Input Validation Rules

All API input is validated before any DB operation:

- All string fields: length limits enforced (match DB column constraints)
- All URL fields: must match `^https://` pattern
- All UUID fields: must match UUID v4 regex
- All enum fields: value must be in allowed set
- Caption text: max 2,000 characters, strip control characters
- DM message text: max 1,000 characters
- Usernames: `/^[a-zA-Z0-9_]{3,30}$/`
- Email: RFC 5322 compliant regex
- Phone: E.164 format `/^\+[1-9]\d{1,14}$/`

---

## 20. Monitoring & Observability

### 20.1 Sentry — Error Monitoring

Every unhandled exception in the API layer and all workers is captured by Sentry with:
- Full stack trace
- Request context (user_id, endpoint, method)
- Job context (job_id, queue_name, attempt_number)
- Environment (production / staging)

**Sentry alert rules:**
- New error type → immediate Slack notification
- Error frequency > 10/minute → immediate alert
- Worker crash → immediate alert
- Dead letter queue job → Sentry issue created

### 20.2 Prometheus Metrics

Collected from all worker processes and the API layer:

```
# Queue metrics
bullmq_queue_waiting{queue="posting_queue"} 12
bullmq_queue_active{queue="posting_queue"} 3
bullmq_queue_failed{queue="posting_queue"} 0
bullmq_queue_completed_total{queue="posting_queue"} 15847

# API metrics
http_request_duration_seconds{path="/api/posts/publish", status="202"}
http_requests_total{path, method, status}

# DM metrics
autodm_sent_total
autodm_rate_limit_hits{type="global"|"per_creator"}
autodm_duplicates_skipped_total

# Platform API metrics
platform_api_calls_total{platform, success="true"|"false"}
platform_api_latency_seconds{platform}

# Worker metrics
worker_job_duration_seconds{worker, queue}
worker_active_count{worker}
```

### 20.3 Grafana Dashboards

**Dashboard 1 — Queue Health:**
- Queue depth per queue (real-time)
- Job processing rate (jobs/minute)
- Failed jobs per queue (last 24h)
- Dead letter queue depth

**Dashboard 2 — Platform Health:**
- API success rate per platform (last 1h)
- API latency per platform
- Active webhook subscriptions count

**Dashboard 3 — AutoDM:**
- DMs sent per hour (global)
- DM rate limit hits (per creator vs global)
- Deduplication skip rate

**Dashboard 4 — Business Metrics:**
- New signups per day
- Active users (published + AutoDM in last 30 days)
- Plan tier distribution
- Upgrade events

### 20.4 Alert Thresholds

| Alert | Threshold | Action |
|---|---|---|
| Dead letter queue depth | > 50 jobs | Page on-call engineer |
| Platform API failure rate | > 20% in 10 minutes | Alert + auto-pause that platform |
| Global DM rate limit | > 180/hour (90% of limit) | Alert — approaching Meta's cap |
| API error rate (5xx) | > 5% in 5 minutes | Alert engineering team |
| Worker down | Any worker with 0 active processes | Immediate alert |
| Database connection pool | > 80% utilised | Alert — approaching Supabase limit |
| R2 upload failure rate | > 10% in 10 minutes | Alert |
| Queue processing latency | Posting queue wait > 60s | Alert — Free users degraded |

---

## 21. Environment Configuration

### 21.1 Environment Tiers

| Environment | Purpose | Database | Domain |
|---|---|---|---|
| `development` | Local engineer development | Local Supabase / Supabase dev project | localhost:3000 |
| `staging` | Pre-production testing | Separate Supabase project | staging.sociofy.bio |
| `production` | Live product | Production Supabase | sociofy.bio |

### 21.2 Feature Flags

Managed via environment variables (or a feature flag tool like PostHog flags):

```
ENABLE_FACEBOOK_AUTODM=false     # Phase 2
ENABLE_LINKEDIN_PUBLISHING=false # Phase 2
ENABLE_SCHEDULING=false          # Phase 3
ENABLE_AI_VOICE_LEARNING=false   # Phase 3
ENABLE_PUBLIC_STATS_PAGE=false   # Phase 3
```

Workers and API routes check these flags before executing feature-specific code. This allows features to be built and tested in staging without deploying to production.

---

## 22. Scaling Thresholds & Upgrade Triggers

As user count grows, certain infrastructure components require plan upgrades or architectural changes.

| Threshold | Component | Required Change |
|---|---|---|
| ~1,000 users | Vercel | No change — Pro handles this comfortably |
| ~10,000 users | Supabase | Monitor connection pool. Consider PgBouncer. |
| ~20,000 users | Upstash Redis | Monitor request count. May need higher tier. |
| ~60,000 users | Vercel | Upgrade to Enterprise (~$400/mo) |
| ~100,000 users | Supabase | Upgrade to Team plan (~$599/mo) |
| ~100,000 users | Workers | Consider dedicated container hosting (Fly.io, Railway) instead of Vercel |
| ~100,000 users | Database | Add read replicas for analytics queries |
| ~200,000 users | Architecture | Consider splitting analytics into a separate read-optimised database |

**Worker horizontal scaling trigger:**
```
If posting_queue.waiting > 100 for 5 consecutive minutes:
  Scale PostWorker instances: current_count + 2
  (Achieved via container orchestration or Trigger.dev auto-scaling)
```

**Database connection management:**
```
Supabase Pro: 60 direct connections
With Supabase's built-in connection pooler (PgBouncer): 200+ effective connections
Workers use pooled connections — never direct connections
Vercel serverless functions use pooled connections with short timeout (5s acquire timeout)
```

---

*This document is internal and confidential. It is the engineering reference for all backend systems. It should be kept current with every architectural change.*

---

**SOCIOFY — Backend Flow & Handling Document**  
*Internal Engineering Reference | Confidential*  
sociofy.bio | sociofy.ai
