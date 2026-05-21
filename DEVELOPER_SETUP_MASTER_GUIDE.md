# 🚀 Sociofy — Developer Platform Master Setup Guide

> **Who is this for?** Whoever is setting up developer accounts for Sociofy.
> You do NOT need to be a programmer. Follow each step one by one.
> Every URL is written in full. Nothing is left to guesswork.

---

## ⚠️ READ THIS FIRST — Understanding Our Setup

### Our Two Systems

Sociofy has two separate parts that work together:

| Part | What it does | Where it runs |
|:---|:---|:---|
| **Frontend** (the website users see) | The dashboard, login pages, all UI | `localhost:5173` locally · `https://sociofy-betaa.vercel.app` on Vercel |
| **Backend** (the engine that talks to APIs) | Handles OAuth logins, webhooks, posting, billing | `localhost:4000` locally · **NOT deployed anywhere publicly yet** |

> 🚨 **CRITICAL THING TO UNDERSTAND:** The Vercel URL (`https://sociofy-betaa.vercel.app`) is **only the frontend**. It cannot receive OAuth callbacks or webhooks. For any platform to successfully "call back" to us, **the backend must be publicly accessible**. Right now it is only running on your local machine.

### What This Means for Developer Setup Right Now

- **During testing/development**, callback URLs and webhook URLs must point to a **public tunnel URL** that exposes your local backend. We have used a tool called **LocalTunnel** for this in the past (you can see it was used before — the tunnel URL was `https://dirty-comics-brush.loca.lt`).
- **LocalTunnel gives a new random URL every time you start it.** This is a problem for developer platforms because you'd have to update the URLs constantly.
- **Recommendation: Use ngrok with a fixed subdomain** for testing. (Instructions below.)
- **For production**: When the backend is deployed to a proper server, all URLs will permanently become `https://api.sociofy.bio/...`.

### Our Domain Plan

| Domain | Purpose | Status |
|:---|:---|:---|
| `www.sociofy.bio` | Primary production app | Not yet deployed |
| `sociofy.pro` | TBD (secondary/alternate) | Not yet deployed |
| `api.sociofy.bio` | Backend API (planned) | Not yet deployed |
| `https://sociofy-betaa.vercel.app` | Frontend only (testing) | ✅ Live |
| `http://localhost:5173` | Frontend local dev | ✅ Your machine |
| `http://localhost:4000` | Backend local dev | ✅ Your machine |

---

## 📋 The Complete `.env` Template — Fill This As You Go

This is for the **backend** (the `backend/.env` file). Every time you get a key from a platform, paste it here.

```env
# ── SERVER ───────────────────────────────────────────────
PORT=4000
# Change this to the tunnel URL when testing with real callbacks:
FRONTEND_URL=http://localhost:5173
# Change this to the tunnel URL when testing (e.g. https://YOUR-TUNNEL.ngrok-free.app):
PLATFORM_REDIRECT_BASE=http://localhost:4000/api/platforms

# ── SUPABASE (Database & Auth) ────────────────────────────
SUPABASE_URL=https://qxdtrhzkirblzxkdbdct.supabase.co
SUPABASE_SERVICE_ROLE_KEY=[already filled — do not change]

# ── META (Instagram, Facebook, Threads) ──────────────────
META_APP_ID=
META_APP_SECRET=
META_WEBHOOK_VERIFY_TOKEN=sociofy_meta_wh_verify_2026

# ── GOOGLE / YOUTUBE ─────────────────────────────────────
GOOGLE_CLIENT_ID=[already filled]
GOOGLE_CLIENT_SECRET=[already filled]
YOUTUBE_API_KEY=

# ── TIKTOK ───────────────────────────────────────────────
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
TIKTOK_WEBHOOK_SECRET=

# ── PINTEREST ────────────────────────────────────────────
PINTEREST_APP_ID=
PINTEREST_APP_SECRET=

# ── LINKEDIN ─────────────────────────────────────────────
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=

# ── STRIPE (Payments) ────────────────────────────────────
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=

# ── CLOUDFLARE R2 (File Storage) ─────────────────────────
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=sociofy-media
R2_PUBLIC_URL=
```

---

## 🔌 Step 0 (Do This Before Any Platform) — Set Up a Stable Public Tunnel

Because the backend only runs on `localhost:4000` and is not publicly deployed yet, you need a "tunnel" — a tool that gives your local machine a public URL so platforms like Meta and Stripe can reach it.

**We recommend ngrok** (free, gives a stable URL on the free plan with a fixed domain).

### How to set up ngrok:

1. Go to **https://ngrok.com** and create a free account.
2. Download and install ngrok on your Mac.
3. In your ngrok dashboard, go to **"Cloud Edge" → "Domains"** and note your free static domain (it looks like `something-something.ngrok-free.app`).
4. Before running any platform tests, start the tunnel by opening a Terminal and running:
   ```
   ngrok http 4000
   ```
5. You will see a URL like:
   ```
   https://something-something.ngrok-free.app → http://localhost:4000
   ```
6. **This is your testing backend URL.** Use this wherever a platform asks for a callback or webhook URL during development.

> 💡 Whenever this document says **[YOUR-TUNNEL-URL]**, replace it with your ngrok URL, e.g. `https://something-something.ngrok-free.app`

> 💡 When production is deployed to `api.sociofy.bio`, all `[YOUR-TUNNEL-URL]` entries below get replaced with `https://api.sociofy.bio`. You will need to update this in each developer portal when that time comes.

---

## 🗂️ Quick Reference — All Callback & Webhook URLs

Use this table as a cheat sheet. Copy the correct URL into each platform. Replace `[YOUR-TUNNEL-URL]` with your actual ngrok URL during testing, and `https://api.sociofy.bio` in production.

| Platform | Field Name | Testing URL | Production URL (future) |
|:---|:---|:---|:---|
| **Google / YouTube** | Authorized Redirect URI | `[YOUR-TUNNEL-URL]/api/platforms/youtube/callback` | `https://api.sociofy.bio/api/platforms/youtube/callback` |
| **Meta** | Webhook Callback URL | `[YOUR-TUNNEL-URL]/api/webhooks/meta` | `https://api.sociofy.bio/api/webhooks/meta` |
| **Meta** | Webhook Verify Token | `sociofy_meta_wh_verify_2026` | *(same, does not change)* |
| **TikTok** | Login Redirect URI | `[YOUR-TUNNEL-URL]/api/platforms/tiktok/callback` | `https://api.sociofy.bio/api/platforms/tiktok/callback` |
| **TikTok** | Webhook URL | `[YOUR-TUNNEL-URL]/api/webhooks/tiktok` | `https://api.sociofy.bio/api/webhooks/tiktok` |
| **Pinterest** | Redirect URI | `[YOUR-TUNNEL-URL]/api/platforms/pinterest/callback` | `https://api.sociofy.bio/api/platforms/pinterest/callback` |
| **LinkedIn** | Redirect URL | `[YOUR-TUNNEL-URL]/api/platforms/linkedin/callback` | `https://api.sociofy.bio/api/platforms/linkedin/callback` |
| **Stripe** | Webhook Endpoint URL | `[YOUR-TUNNEL-URL]/api/webhooks/stripe` | `https://api.sociofy.bio/api/webhooks/stripe` |

**URLs that are the same everywhere (never change):**

| Field | URL |
|:---|:---|
| App Homepage / Website | `https://www.sociofy.bio` |
| Privacy Policy | `https://www.sociofy.bio/privacy` |
| Terms of Service | `https://www.sociofy.bio/terms` |

> ⚠️ Note: `privacy` and `terms` pages need to exist on the website before submitting apps for review on Meta and LinkedIn. For now, while developing, most platforms don't check these during initial setup.

---
---

# PART 1: GOOGLE / YOUTUBE

> **Current status in code:** ✅ YouTube OAuth is already implemented in `backend/src/routes/platforms.ts`. The `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are already in your `backend/.env`. What's missing: the `YOUTUBE_API_KEY`, and the redirect URI registered in the Google Console needs to include your tunnel URL (or production URL) — not just localhost.

## Step 1.1 — Access the Google Cloud Console

1. Open: **https://console.cloud.google.com/**
2. Sign in with the Google account that owns the Sociofy project.
3. At the top, click the **project dropdown** and select the existing **"Sociofy"** project. If it doesn't exist, click **"New Project"**, name it `Sociofy`, and create it.

---

## Step 1.2 — Enable YouTube Data API v3 (if not already done)

1. In the left sidebar, click **"APIs & Services" → "Library"**.
2. Search for **"YouTube Data API v3"**.
3. Click it → click **"Enable"**. (If it says "Manage", it's already enabled — skip this.)

---

## Step 1.3 — Update the OAuth Consent Screen

1. Left sidebar → **"APIs & Services" → "OAuth consent screen"**.
2. Click **"Edit App"**.
3. Make sure these are filled in:
   - **App Name:** `Sociofy`
   - **App Homepage:** `https://www.sociofy.bio`
   - **Privacy Policy URL:** `https://www.sociofy.bio/privacy`
   - **Terms of Service URL:** `https://www.sociofy.bio/terms`
   - **Authorized Domains:** `sociofy.bio`
4. Click **"Save and Continue"**.
5. On the **Scopes** step, confirm these three scopes are listed (add them if not):
   - `https://www.googleapis.com/auth/youtube.upload`
   - `https://www.googleapis.com/auth/youtube.readonly`
   - `https://www.googleapis.com/auth/yt-analytics.readonly`
6. Click **"Save and Continue"** through to the end.

---

## Step 1.4 — Add Your Redirect URI to the OAuth Credentials

> Your credentials already exist (the Client ID and Secret are in the `.env`). You just need to add the new redirect URIs.

1. Left sidebar → **"APIs & Services" → "Credentials"**.
2. Find the entry under **"OAuth 2.0 Client IDs"** that starts with the Client ID from your `.env`.
3. Click the **pencil/edit icon** on the right.
4. Under **"Authorized redirect URIs"**, click **"+ Add URI"** for each of the following:
   - `http://localhost:4000/api/platforms/youtube/callback` ← for local dev (already there or add it)
   - `[YOUR-TUNNEL-URL]/api/platforms/youtube/callback` ← for testing with real OAuth
   - `https://api.sociofy.bio/api/platforms/youtube/callback` ← for production (add now, it just won't work until deployed)
5. Click **"Save"**.

---

## Step 1.5 — Create an API Key (for `YOUTUBE_API_KEY`)

1. On the **Credentials** page, click **"+ Create Credentials" → "API Key"**.
2. Copy the key shown. This is `YOUTUBE_API_KEY`.
3. Click **"Edit API Key"** → under "API restrictions" → select "Restrict key" → choose **"YouTube Data API v3"** → Save. (This limits the key's power for safety.)
4. Paste it into your `backend/.env` as `YOUTUBE_API_KEY=`.

---

## Step 1.6 — Also Register in Google Cloud for OAuth (Google Sign-In for Sociofy users)

> Your app uses "Sign in with Google" on the login page. This uses the same credentials but the redirect goes to the **frontend**, not the backend.

1. On the same OAuth Credentials edit page (Step 1.4 above), also add under **"Authorized redirect URIs"**:
   - `http://localhost:5173` ← for local frontend
   - `https://sociofy-betaa.vercel.app` ← for Vercel frontend
   - `https://www.sociofy.bio` ← for production frontend
2. Under **"Authorized JavaScript origins"**, add:
   - `http://localhost:5173`
   - `https://sociofy-betaa.vercel.app`
   - `https://www.sociofy.bio`
3. Click **"Save"**.

---

## ✅ GOOGLE / YOUTUBE CHECKLIST

- [ ] OAuth Consent Screen updated with sociofy.bio URLs
- [ ] Redirect URIs updated: localhost + tunnel + production
- [ ] `GOOGLE_CLIENT_ID` → already in `.env` ✅
- [ ] `GOOGLE_CLIENT_SECRET` → already in `.env` ✅
- [ ] Created API Key → pasted as `YOUTUBE_API_KEY`

---
---

# PART 2: META (Instagram + Facebook + Threads)

> **Current status in code:** ❌ No Meta OAuth or webhook code exists yet in the backend. The backend routes for Meta callback + webhook will need to be built. However, you can still register the app on Meta's developer portal now, collect the keys, and we will build the backend routes when it's time.

> **Key concept:** Instagram, Facebook, and Threads are all owned by Meta. One app on Meta handles all three.

## Step 2.1 — Create a Meta Developer Account

1. Go to: **https://developers.facebook.com**
2. Click **"Get Started"** in the top-right.
3. Log in with the **Facebook account that will be the owner/admin** (use a founder or company account, not a personal one).
4. Accept the Developer Terms of Service.
5. You will land on the **Meta for Developers dashboard**.

---

## Step 2.2 — Create the App

1. Click **"Create App"**.
2. When asked "What do you want your app to do?" → Select **"Other"** → Click **Next**.
3. Select app type → **"Business"** → Click **Next**.
4. Fill in:
   - **App Name:** `Sociofy`
   - **App Contact Email:** your company email (e.g. `hello@sociofy.bio`)
   - **Business Account:** Link to your Meta Business Suite if you have one. If not, skip for now.
5. Click **"Create App"** (may ask you to re-enter your Facebook password).

---

## Step 2.3 — Collect Your App ID and App Secret

1. In the left sidebar: **"App Settings" → "Basic"**.
2. **App ID** → Copy this. This is `META_APP_ID`.
3. **App Secret** → Click "Show" (enter password if prompted). Copy this. This is `META_APP_SECRET`.
4. Also fill in on this same page:
   - **Privacy Policy URL:** `https://www.sociofy.bio/privacy`
   - **Terms of Service URL:** `https://www.sociofy.bio/terms`
   - **App Icon:** Upload the Sociofy logo
5. Click **"Save Changes"**.
6. Paste `META_APP_ID` and `META_APP_SECRET` into your `backend/.env`.

> ⚠️ Never share the App Secret publicly. It is equivalent to a master password.

---

## Step 2.4 — Add Required Products to the App

On the left sidebar, click **"Add Product"** (or look for **"Use Cases"** — Meta updates this menu periodically). Click **"Set Up"** next to:

| Product | Why |
|:---|:---|
| **Instagram** | Posting, reading comments, sending DMs on Instagram |
| **Messenger** | Facebook Page DMs and messaging |
| **Webhooks** | Real-time notifications for comments, DMs, etc. |

---

## Step 2.5 — Set Up Webhooks

> **What is a Webhook?** When someone comments on an Instagram post or sends a DM, Meta will instantly "ping" our server to tell us. The Webhook is our server's address that Meta pings. This is how the Auto-DM feature works.

> ⚠️ **Important limitation right now:** The Webhook Setup requires our backend to be publicly reachable. This means you need your ngrok tunnel running (`ngrok http 4000`) before doing this step.

1. In the left sidebar, click **"Webhooks"** (under Products).
2. At the top of the page, there is a **dropdown** — select **"Instagram"**.
3. Click **"Subscribe to this object"**. A popup appears.
4. Fill in:
   - **Callback URL:** `[YOUR-TUNNEL-URL]/api/webhooks/meta`
     *(Replace `[YOUR-TUNNEL-URL]` with your actual ngrok URL, e.g. `https://abc123.ngrok-free.app`)*
   - **Verify Token:** `sociofy_meta_wh_verify_2026`
5. Click **"Verify and Save"**.

> 💡 **What happens when you click Verify?** Meta sends a quick "test knock" to the Callback URL. Our backend must respond correctly for this to pass. Since the Meta webhook route is not yet built in the backend code, **this step will fail right now**. That is okay — make a note to come back to this after the engineer builds the `/api/webhooks/meta` route. The credentials (App ID, Secret) are still valid and can be collected now.

6. Once verification passes (after route is built), subscribe to these fields:

   **For Instagram** (select "Instagram" in the dropdown):
   - `comments` — triggers Auto-DM when someone comments
   - `messages` — triggers Auto-DM when someone DMs
   - `story_insights` — story analytics

   **For Page/Facebook** (change dropdown to "Page"):
   - `feed`
   - `messages`

---

## Step 2.6 — Note on Permissions for App Review

When Sociofy is ready to launch publicly, you will need to submit to Meta for App Review. The permissions to request are listed here for future reference — you do not need to action these now:

**Instagram:** `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments`, `instagram_manage_messages`

**Facebook (Page):** `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_messaging`

**Threads:** `threads_basic`, `threads_content_publish`, `threads_manage_replies`, `threads_read_replies`

---

## ✅ META CHECKLIST

- [ ] App created on developers.facebook.com
- [ ] Privacy Policy URL added: `https://www.sociofy.bio/privacy`
- [ ] Terms of Service URL added: `https://www.sociofy.bio/terms`
- [ ] Copied **App ID** → pasted as `META_APP_ID`
- [ ] Copied **App Secret** → pasted as `META_APP_SECRET`
- [ ] Products added: Instagram, Messenger, Webhooks
- [ ] Webhook Callback URL set (requires backend route to be built first): `[YOUR-TUNNEL-URL]/api/webhooks/meta`
- [ ] Webhook Verify Token entered: `sociofy_meta_wh_verify_2026`
- [ ] Subscribed to Instagram fields: `comments`, `messages`, `story_insights`
- [ ] Subscribed to Page fields: `feed`, `messages`

---
---

# PART 3: TIKTOK

> **Current status in code:** ❌ No TikTok OAuth or webhook code exists in the backend yet.

> **Platform note (2026):** TikTok reorganized their developer portal. The flow below reflects the current portal at `developers.tiktok.com`. If you see slightly different menus, the key concepts (Redirect URI, Client Key, Client Secret) are the same.

## Step 3.1 — Create a TikTok Developer Account

1. Go to: **https://developers.tiktok.com/**
2. Click **"Log In"** — sign in using a TikTok account (use the company/founder account).
3. Click your avatar → **"My Apps"**.

---

## Step 3.2 — Create the App

1. Click **"Connect an app"** or **"Create App"**.
2. Select **"Web"** as the app type.
3. Fill in:
   - **App Name:** `Sociofy`
   - **Category:** Marketing / Social Media Tool
   - **Description:** Social media scheduling and management tool for creators.
4. Under **OAuth settings / Login Kit**, add the **Redirect URI**:
   - Testing: `[YOUR-TUNNEL-URL]/api/platforms/tiktok/callback`
   - Production (add now for future): `https://api.sociofy.bio/api/platforms/tiktok/callback`
5. Fill in:
   - **Privacy Policy URL:** `https://www.sociofy.bio/privacy`
   - **Terms of Service URL:** `https://www.sociofy.bio/terms`
6. Save/Submit the app.

---

## Step 3.3 — Collect Credentials

1. Open your newly created app → look for **"App Info"** or **"Development"** tab.
2. Copy:
   - **Client Key** → This is `TIKTOK_CLIENT_KEY`
   - **Client Secret** → This is `TIKTOK_CLIENT_SECRET`
3. Paste both into your `backend/.env`.

---

## Step 3.4 — Request Required Scopes

Find the **Scopes** or **Products** section in your app settings. Request:

| Scope | Purpose |
|:---|:---|
| `user.info.basic` | Read basic user profile |
| `video.upload` | Upload videos to TikTok |
| `video.publish` | Publish uploaded videos |

---

## Step 3.5 — Set Up Webhooks

1. In the app settings, find the **"Webhooks"** section.
2. Enter the **Webhook URL:**
   - Testing: `[YOUR-TUNNEL-URL]/api/webhooks/tiktok`
   - Production: `https://api.sociofy.bio/api/webhooks/tiktok`
3. Select the event: `video.publish.status` (notifies us when a video finishes publishing).
4. TikTok will give you a **Webhook Secret**. Copy it.
   - This is `TIKTOK_WEBHOOK_SECRET`
5. Paste into `backend/.env`.

---

## ✅ TIKTOK CHECKLIST

- [ ] App created on developers.tiktok.com
- [ ] Redirect URI added (tunnel or production URL)
- [ ] Privacy Policy: `https://www.sociofy.bio/privacy`
- [ ] Terms of Service: `https://www.sociofy.bio/terms`
- [ ] Copied **Client Key** → pasted as `TIKTOK_CLIENT_KEY`
- [ ] Copied **Client Secret** → pasted as `TIKTOK_CLIENT_SECRET`
- [ ] Webhook URL set
- [ ] Copied **Webhook Secret** → pasted as `TIKTOK_WEBHOOK_SECRET`

---
---

# PART 4: PINTEREST

> **Current status in code:** ❌ No Pinterest OAuth code exists in the backend yet.

## Step 4.1 — Access Pinterest Developer Portal

1. Go to: **https://developers.pinterest.com/**
2. Click **"My Apps"** in the top navigation.
3. Log in with your Pinterest business account.

---

## Step 4.2 — Create the App

1. Click **"Connect app"** or the **"+"** button.
2. Fill in:
   - **App Name:** `Sociofy`
   - **Description:** Social media management tool for scheduling and posting to Pinterest.
   - **Website URL:** `https://www.sociofy.bio`
3. Under **Redirect URIs**, add:
   - `[YOUR-TUNNEL-URL]/api/platforms/pinterest/callback` (for testing)
   - `https://api.sociofy.bio/api/platforms/pinterest/callback` (for production, add now)
4. Fill in:
   - **Privacy Policy URL:** `https://www.sociofy.bio/privacy`
   - **Terms of Service URL:** `https://www.sociofy.bio/terms`
5. Save / Submit.

---

## Step 4.3 — Collect Credentials

From the **App Details** page, copy:
- **App ID** → This is `PINTEREST_APP_ID`
- **App Secret Key** → This is `PINTEREST_APP_SECRET`

Paste both into `backend/.env`.

---

## Step 4.4 — Request Scopes

In the app settings, request:

| Scope | Purpose |
|:---|:---|
| `boards:read` | Read user's boards |
| `boards:write` | Create boards |
| `pins:read` | Read existing pins |
| `pins:write` | Create new pins (posts) |

---

## ✅ PINTEREST CHECKLIST

- [ ] App created on developers.pinterest.com
- [ ] Redirect URI set (tunnel or production URL)
- [ ] Privacy Policy: `https://www.sociofy.bio/privacy`
- [ ] Terms of Service: `https://www.sociofy.bio/terms`
- [ ] Copied **App ID** → pasted as `PINTEREST_APP_ID`
- [ ] Copied **App Secret Key** → pasted as `PINTEREST_APP_SECRET`

---
---

# PART 5: LINKEDIN

> **Current status in code:** ❌ No LinkedIn OAuth code exists in the backend yet.

> **Important:** LinkedIn requires your app to be linked to a **LinkedIn Company Page**. Make sure Sociofy has a Company Page on LinkedIn before starting this step.

## Step 5.1 — Access LinkedIn Developer Portal

1. Go to: **https://www.linkedin.com/developers/apps**
2. Log in with your LinkedIn personal account (the one that is an admin of the Sociofy Company Page).

---

## Step 5.2 — Create the App

1. Click **"Create App"**.
2. Fill in:
   - **App Name:** `Sociofy`
   - **LinkedIn Page:** Search for and select the Sociofy LinkedIn Company Page.
   - **Privacy Policy URL:** `https://www.sociofy.bio/privacy`
   - **App Logo:** Upload the Sociofy logo.
3. Check the legal agreement checkbox.
4. Click **"Create App"**.

---

## Step 5.3 — Collect Credentials and Add Redirect URL

1. Go to the **"Auth"** tab.
2. Under **"OAuth 2.0 settings"**, click **"Add redirect URL"** and enter:
   - `[YOUR-TUNNEL-URL]/api/platforms/linkedin/callback` (for testing)
   - `https://api.sociofy.bio/api/platforms/linkedin/callback` (for production)
3. Click **"Update"**.
4. On the same Auth tab, copy:
   - **Client ID** → This is `LINKEDIN_CLIENT_ID`
   - **Client Secret** → Click "Show" and copy. This is `LINKEDIN_CLIENT_SECRET`
5. Paste both into `backend/.env`.

---

## Step 5.4 — Request Products

1. Click the **"Products"** tab.
2. Click **"Request Access"** next to:
   - **Share on LinkedIn** — Required for posting content
   - **Sign In with LinkedIn using OpenID Connect** — Required for user login
3. For each, fill in the brief form explaining Sociofy is a social media scheduling tool.

> LinkedIn product approvals typically take 1–3 business days.

---

## ✅ LINKEDIN CHECKLIST

- [ ] Sociofy LinkedIn Company Page exists
- [ ] App created on linkedin.com/developers/apps
- [ ] Linked to Sociofy LinkedIn Company Page
- [ ] Privacy Policy URL added: `https://www.sociofy.bio/privacy`
- [ ] Redirect URL added (tunnel or production URL)
- [ ] Copied **Client ID** → pasted as `LINKEDIN_CLIENT_ID`
- [ ] Copied **Client Secret** → pasted as `LINKEDIN_CLIENT_SECRET`
- [ ] Requested product: **Share on LinkedIn**
- [ ] Requested product: **Sign In with LinkedIn using OpenID Connect**

---
---

# PART 6: STRIPE (Payments)

> **Current status in code:** ✅ Stripe webhook route exists in `backend/src/routes/webhooks.ts`. The `STRIPE_WEBHOOK_SECRET` in `.env` is filled with a placeholder — needs the real value.

## Step 6.1 — Access Stripe Dashboard

1. Go to: **https://dashboard.stripe.com/**
2. Log in. Stay in **"Test Mode"** (top-right toggle) during development.

---

## Step 6.2 — Set Up the Webhook Endpoint

1. Left sidebar → **"Developers" → "Webhooks"**.
2. Click **"+ Add endpoint"**.
3. Enter:
   - **Endpoint URL (testing):** `[YOUR-TUNNEL-URL]/api/webhooks/stripe`
   - **Endpoint URL (production):** `https://api.sociofy.bio/api/webhooks/stripe`
4. Under **"Select events to listen to"**, add:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
5. Click **"Add endpoint"**.
6. Open the endpoint you just created. Find **"Signing secret"** → click **"Reveal"** → copy the `whsec_...` value.
   - This is `STRIPE_WEBHOOK_SECRET`
7. Paste into `backend/.env`.

> ⚠️ Note: You need a separate webhook endpoint for testing (pointing to your tunnel) and for production. You can have both in Stripe. The Signing Secret is different for each endpoint — use the one matching your current environment.

---

## ✅ STRIPE CHECKLIST

- [ ] Stripe account set up
- [ ] Webhook endpoint added with correct URL
- [ ] Events subscribed: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`
- [ ] Copied **Signing Secret** → pasted as `STRIPE_WEBHOOK_SECRET`

---
---

# PART 7: CLOUDFLARE R2 (Media Storage)

> **Current status in code:** R2 variables are in `backend/.env` as placeholders (`fill_in_later`). R2 is used to store media files (images, videos) before they are posted to social media.

## Step 7.1 — Access Cloudflare Dashboard

1. Go to: **https://dash.cloudflare.com/**
2. Log in. In the left sidebar, click **"R2 Object Storage"**.

---

## Step 7.2 — Create the Bucket

1. Click **"Create bucket"**.
2. **Bucket Name:** `sociofy-media` *(must be exactly this — it's already in the code)*
3. Choose a location. For Indian users, choose **"Asia Pacific (APAC)"**.
4. Click **"Create bucket"**.

---

## Step 7.3 — Collect Your Account ID

1. Go back to the main Cloudflare dashboard home (`https://dash.cloudflare.com/`).
2. On the right side under **"Account ID"**, copy the long string.
   - This is `R2_ACCOUNT_ID`

---

## Step 7.4 — Create API Tokens

1. In R2, click **"Manage R2 API Tokens"** (or go to: `https://dash.cloudflare.com/?to=/:account/r2/api-tokens`).
2. Click **"Create API Token"**.
3. Set permissions: **Object Read & Write** for the `sociofy-media` bucket.
4. Click **"Create API Token"**.
5. Copy immediately (shown only once!):
   - **Access Key ID** → `R2_ACCESS_KEY_ID`
   - **Secret Access Key** → `R2_SECRET_ACCESS_KEY`
6. Paste both into `backend/.env`.

---

## Step 7.5 — Enable Public Access URL

1. In R2 → click your `sociofy-media` bucket → **"Settings"** tab.
2. Under **"Public access"**, enable the **R2.dev subdomain** (or connect `media.sociofy.bio` as a custom domain for a cleaner URL).
3. Copy the resulting public URL (looks like `https://pub-xxxx.r2.dev` or your custom domain).
   - This is `R2_PUBLIC_URL`
4. Paste into `backend/.env`.

---

## ✅ CLOUDFLARE R2 CHECKLIST

- [ ] Bucket created with exact name: `sociofy-media`
- [ ] Copied **Account ID** → pasted as `R2_ACCOUNT_ID`
- [ ] Created API Token → pasted `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY`
- [ ] Public URL enabled → pasted as `R2_PUBLIC_URL`

---
---

# 🏁 MASTER PROGRESS TABLE

| Platform | Keys to Collect | Backend Route Built? | Status |
|:---|:---|:---:|:---:|
| **Google / YouTube** | Client ID ✅, Client Secret ✅, API Key | ✅ Yes | ⬜ API Key missing |
| **Meta (IG/FB/Threads)** | App ID, App Secret, Webhook verified | ❌ Not yet | ⬜ |
| **TikTok** | Client Key, Client Secret, Webhook Secret | ❌ Not yet | ⬜ |
| **Pinterest** | App ID, App Secret | ❌ Not yet | ⬜ |
| **LinkedIn** | Client ID, Client Secret | ❌ Not yet | ⬜ |
| **Stripe** | Webhook Signing Secret | ✅ Yes | ⬜ Real secret needed |
| **Cloudflare R2** | Account ID, Access Key, Secret Key, Public URL | ✅ Yes | ⬜ All missing |

---

## 🔐 Security Rules — Non-Negotiable

1. **Store everything in 1Password or Bitwarden**, not in WhatsApp or Email.
2. **Never commit the `backend/.env` file to GitHub.** (It is already in `.gitignore` — do not remove it from there.)
3. **Never share the App Secret or Client Secret with anyone** who doesn't absolutely need it.
4. The `SUPABASE_SERVICE_ROLE_KEY` already in your `.env` is extremely powerful — treat it like the master key to your entire database.

---

> **Document Owner:** Sociofy Engineering
> **Last Updated:** April 2026
> **Note:** When the backend is deployed to `api.sociofy.bio`, go through every developer portal and update the testing tunnel URLs to the permanent production URL.
