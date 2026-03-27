# SOCIOFY — User Journey Document

**Document Type:** Internal Product Reference  
**Version:** 1.0  
**Status:** Confidential  
**Domain:** sociofy.bio | sociofy.ai

---

> **Purpose of this document:** This document maps every step a creator takes from the moment they first encounter Sociofy to the moment they become a long-term, deeply activated user. It covers every touchpoint, decision point, screen state, success path, failure path, and system behaviour in between. It is written for product, engineering, and design teams. It is not marketing copy.

---

## Table of Contents

1. [User Personas](#1-user-personas)
2. [Journey Overview — The Five Stages](#2-journey-overview--the-five-stages)
3. [Stage 1 — Discovery & Arrival](#3-stage-1--discovery--arrival)
4. [Stage 2 — Signup & Authentication](#4-stage-2--signup--authentication)
5. [Stage 3 — Onboarding & Platform Connection](#5-stage-3--onboarding--platform-connection)
6. [Stage 4 — First Value Loop (Activation)](#6-stage-4--first-value-loop-activation)
7. [Stage 5 — The Core Daily Loop](#7-stage-5--the-core-daily-loop)
8. [Feature Deep-Dives — Per-Feature Journey](#8-feature-deep-dives--per-feature-journey)
   - [8.1 Multi-Platform Publishing Journey](#81-multi-platform-publishing-journey)
   - [8.2 AutoDM Automation Journey](#82-autodm-automation-journey)
   - [8.3 AI Smart Captions Journey](#83-ai-smart-captions-journey)
   - [8.4 Link-in-Bio Journey](#84-link-in-bio-journey)
   - [8.5 Analytics Journey](#85-analytics-journey)
9. [Plan Tier Journeys](#9-plan-tier-journeys)
   - [9.1 Free Plan Journey](#91-free-plan-journey)
   - [9.2 Upgrade Journey — Free to Pro](#92-upgrade-journey--free-to-pro)
   - [9.3 Plus Plan Journey](#93-plus-plan-journey)
10. [Error & Edge Case Journeys](#10-error--edge-case-journeys)
11. [Notification & Re-engagement Journey](#11-notification--re-engagement-journey)
12. [Account Management Journey](#12-account-management-journey)
13. [Retention & Ecosystem Lock-In Journey](#13-retention--ecosystem-lock-in-journey)
14. [Emotional Journey Map](#14-emotional-journey-map)
15. [Journey Metrics & Success Signals](#15-journey-metrics--success-signals)

---

## 1. User Personas

Before mapping the journey, it is essential to understand who is making the journey. Sociofy is built exclusively for individual content creators. There are no agency personas, no brand personas, no multi-seat team personas.

### Persona A — The Manually Overwhelmed Creator

**Who they are:** A creator posting to 3 or more platforms. They have a process — it works — but it consumes an enormous amount of time. They upload to Instagram, then re-upload to TikTok, then re-upload to YouTube. They write captions three times. They respond to comments manually when they can. They have never paid for a tool because nothing felt worth it until now.

**Their core frustration:** Time. Every hour spent on distribution is an hour not spent creating.

**What they need from Sociofy:** Multi-platform publishing and AI captions. They want to compress their distribution time dramatically.

**How they find Sociofy:** A creator they follow mentions it. A YouTube video about creator tools. Word of mouth.

**Their activation path:** Signs up → Connects Instagram and TikTok → Publishes first multi-platform post → Sees time saved → Keeps coming back.

---

### Persona B — The Engagement-Focused Creator

**Who they are:** A creator with an active, commenting audience. They get dozens to hundreds of comments per post but cannot respond to all of them. They know comments are opportunities — people who want a link, a resource, a reply — but the volume is unmanageable manually.

**Their core frustration:** Lost engagement. Every unanswered comment is a missed connection.

**What they need from Sociofy:** AutoDM automation. They want every keyword comment to trigger an instant, personalised DM.

**How they find Sociofy:** Searching for Instagram DM automation tools. Word of mouth from another creator.

**Their activation path:** Signs up → Connects Instagram → Creates first AutoDM rule → Watches first AutoDM fire on a real comment → Converted.

---

### Persona C — The Paying-Too-Much Creator

**Who they are:** A creator already paying for a link-in-bio subscription. They use it solely for their link page. They feel the monthly charge is hard to justify for a single feature. They have been meaning to find an alternative.

**Their core frustration:** Cost of single-feature tools. They want more utility per dollar.

**What they need from Sociofy:** Free link-in-bio as baseline, with publishing and AutoDM as upside they didn't expect.

**How they find Sociofy:** Searching for free link-in-bio tools. A recommendation.

**Their activation path:** Signs up → Claims username → Sets up link-in-bio page → Discovers publishing → Becomes a fuller user than expected.

---

### Persona D — The Growth-Obsessed Creator

**Who they are:** A serious creator tracking metrics carefully. They want to know which platforms are growing, which posts performed, how their automations are converting. They think in data.

**Their core frustration:** Tool fragmentation. Their data is scattered across five platform dashboards. There is no single view.

**What they need from Sociofy:** Aggregated analytics. The ability to see everything in one place, compare platforms, and make decisions.

**How they find Sociofy:** Researching creator tools. Product comparison articles.

**Their activation path:** Signs up → Connects all platforms → Views unified dashboard → Sees cross-platform analytics → Plans content around data.

---

## 2. Journey Overview — The Five Stages

The user journey is structured in five sequential stages. Each stage has a clear entry point, a set of actions, a success outcome, and a failure/drop-off risk.

```
Stage 1        Stage 2        Stage 3        Stage 4        Stage 5
DISCOVERY  →   SIGNUP     →   ONBOARDING →   ACTIVATION →   DAILY LOOP
& ARRIVAL      & AUTH         & CONNECTION   (First Value)  (Retention)

First          Account        Platform       First post     Habit formed
contact        created        connected      published +    Loop repeats
with           and            to Sociofy     first AutoDM   daily/weekly
Sociofy        verified                      fired
```

**North Star:** A creator who has published at least one post AND fired at least one AutoDM within the last 30 days is a fully activated, retained user. Every stage of the journey is designed to reach this state as quickly as possible.

**Target time from signup to activation:** Under 10 minutes of active use.

---

## 3. Stage 1 — Discovery & Arrival

### 3.1 How Creators Find Sociofy

Sociofy runs zero paid advertising. All discovery is organic. The following are the real paths a creator takes before landing on sociofy.bio.

**Channel 1 — Word of Mouth**
A creator they follow or trust mentions Sociofy in a story, a YouTube video, a podcast, or a DM. This is the highest-intent channel. The creator arrives with social proof already established. They are not evaluating — they are confirming.

**Channel 2 — AutoDM Watermark**
A creator receives an AutoDM from someone they follow. The DM ends with "Sent via @Sociofy". The recipient sees this, becomes curious, searches Sociofy, and arrives at the landing page. This is passive acquisition at zero marginal cost.

**Channel 3 — Bio Page Discovery**
A fan or fellow creator visits sociofy.bio/@username — a creator's link-in-bio page. The "Powered by Sociofy" footer on Free plan pages generates awareness. Some click it and arrive at the landing page.

**Channel 4 — SEO / Search**
A creator searching for "free link in bio tool", "Instagram DM automation", or "post to multiple platforms at once" finds Sociofy in search results. The sociofy.bio domain compounds authority over time with every new creator username indexed.

**Channel 5 — Content Marketing**
Sociofy publishes content on the same platforms it serves. A creator watching a video or reading a thread about creator productivity tools encounters Sociofy naturally.

**Channel 6 — Referral Link**
An existing Sociofy creator shares their referral code. The arriving creator lands on the signup page with a referral code pre-filled.

---

### 3.2 The Landing Page (sociofy.bio)

The landing page URL is sociofy.bio — a deliberate alignment between the product and the domain. Every creator who visits already understands a key feature before reading a word.

**What the creator sees on arrival:**

The landing page communicates the product clearly and without clutter. The focus is on two things: the Free plan as the entry point, and the Pro plan as the upgrade path. The Plus plan is not featured on the landing page.

**Primary call-to-action:** Sign up free — no credit card required.

**Secondary call-to-action:** See how it works (short explainer or demo).

**What the landing page does not include:**
- Competitor comparisons
- Follower count requirements or targeting
- Pricing tables with more than two tiers prominently visible
- Countdown timers or artificial urgency

**Creator decision at landing page:**

```
Creator arrives at sociofy.bio
         │
         ├── Reads / scrolls page
         │
         ├── Clicks "Sign up free"  ──→  Proceeds to Stage 2
         │
         └── Leaves page  ──→  Journey ends (drop-off)
```

**Drop-off risk:** A creator who does not immediately see the relevance of the platform will leave within 10–20 seconds. The landing page must answer "what does this do and why does it matter to me" in the above-the-fold content, without requiring scroll.

---

## 4. Stage 2 — Signup & Authentication

### 4.1 Authentication Options

The creator arrives at the signup screen. Two paths are available.

```
Signup Screen
      │
      ├── Path A: Continue with Google  (Recommended)
      │
      └── Path B: Sign up with Email
```

---

### 4.2 Path A — Google OAuth (Recommended)

This is the primary, recommended path. It is the fastest route to account creation and requires the fewest steps.

**Step-by-step:**

1. Creator clicks "Continue with Google"
2. Google OAuth popup or redirect is triggered
3. Creator selects their Google account (or is already authenticated in browser)
4. Google requests permission grant for basic profile information (name, email, profile photo)
5. Creator grants permission
6. Sociofy receives the OAuth token and creates the account automatically
7. No phone verification required for this path
8. Creator is logged in and taken directly to onboarding

**System actions at account creation (background):**
- User record created in `users` table with `plan_tier = free`
- `referral_code` generated and assigned
- `referred_by` populated if referral code was present in URL
- `join_date` timestamped
- `two_fa_enabled` set to false (can be enabled in Settings)
- `bio_pages` record created with username prompt pending
- Welcome email dispatched via Resend
- Session JWT token issued and stored

**Time to complete:** 20–30 seconds.

**Drop-off risk:** Low. Google OAuth is frictionless. Drop-off typically occurs only if the creator abandons mid-flow (closes the Google popup).

---

### 4.3 Path B — Email Signup

This path requires more steps but serves creators who prefer not to use Google OAuth or do not have a Google account.

**Step-by-step:**

1. Creator enters their full name
2. Creator enters their email address
3. Creator sets a password (minimum requirements enforced, shown inline)
4. Creator enters their mobile number
5. Creator clicks "Create account"
6. System sends a one-time password (OTP) to the mobile number via MSG91 or 2factor.in
7. A 6-digit OTP input screen appears
8. Creator enters the OTP
9. OTP is validated
10. Account is created on successful verification
11. Creator is taken to onboarding

**OTP behaviour details:**
- OTP is valid for 10 minutes
- Creator can request a resend after 60 seconds
- Maximum 3 resend attempts before lockout (requires waiting or contacting support)
- If OTP expires, the creator must re-enter their mobile number and request a new one
- Incorrect OTP entries: 5 attempts allowed before lockout

**System actions at account creation (background):**
- All same actions as Google OAuth path
- Additionally: password stored as bcrypt hash, never in plaintext
- `phone_number` stored for future 2FA and OTP use

**Time to complete:** 90–120 seconds (excluding OTP wait time, which is typically under 30 seconds).

**Drop-off risks:**
- Creator enters incorrect mobile number and OTP never arrives
- Creator does not have access to their mobile at time of signup
- Creator is deterred by the phone verification requirement

**Error states:**
- Invalid email format → inline error, field highlighted
- Password too weak → inline strength indicator, requirement list shown
- Mobile number format invalid → inline error
- OTP incorrect → "Incorrect code. X attempts remaining."
- OTP expired → "Code expired. Request a new one."
- Mobile number already registered → "An account with this number exists. Sign in instead."

---

### 4.4 Username Claim

Immediately after account creation (both paths), the creator is prompted to claim their sociofy.bio username.

**Why this happens here, not later:**
- Username claim creates immediate identity investment in the platform
- The link-in-bio URL becomes something the creator wants to protect
- It is easier to get this commitment at the moment of peak intent (just signed up)

**Username claim screen:**

The creator sees a preview of their future link-in-bio URL: `sociofy.bio/@[username]`

As they type, the URL preview updates in real-time. Availability is checked via a debounced API call (400ms delay after typing stops).

**Validation rules:**
- Minimum 3 characters, maximum 30
- Alphanumeric characters and underscores only
- No spaces
- Not already claimed by another user
- Not a reserved system word (e.g., `admin`, `settings`, `api`, `support`)

**States:**
- Typing → URL preview updates live
- Available → Green checkmark, "Available" label shown
- Unavailable → Red indicator, "Already taken. Try another." shown
- Invalid format → "Only letters, numbers, and underscores allowed."

**Important rule:** Username cannot be changed after claim except through a support request. The creator is shown a notice: *"Choose carefully — your username cannot be changed without contacting support."*

**System action:** On confirmation, `bio_pages` record is created with the claimed username.

---

## 5. Stage 3 — Onboarding & Platform Connection

### 5.1 Onboarding Sequence

After username claim, the creator sees a brief onboarding sequence. This is not a tutorial — it is an orientation. The goal is to communicate the three most important capabilities in the shortest possible time, then move the creator directly toward connecting their first platform.

**Format:** 3 slides maximum, or a 60-second explainer video. The creator can skip at any point.

**Slide 1 — Publishing**
*What it covers:* Upload once, connect your platforms, publish everywhere simultaneously. One interface for all platforms.

**Slide 2 — AutoDM**
*What it covers:* Set a keyword rule on your posts. When someone comments with that keyword, Sociofy automatically sends them a DM. It runs in the background without any action from you.

**Slide 3 — Everything else**
*What it covers:* Link-in-bio page is free and permanent. Analytics pulls data from all connected platforms into one dashboard. AI generates platform-specific captions.

**After the final slide:**
- Primary button: "Connect your platforms →"
- Secondary text: "Skip for now (you can connect later in Settings)"

**Design principle:** Onboarding must not become a barrier. If the creator clicks skip, that is fine. They can connect platforms any time. The goal is to motivate connection, not force it.

---

### 5.2 Platform Connection

The creator lands on the platform connection screen. This is one of the most critical screens in the entire product.

**Why platform connection is critical:**
- A creator with zero platforms connected cannot publish, cannot set up AutoDM, and cannot see analytics
- Every feature of the core product requires at least one connected platform
- The longer a creator goes without connecting a platform, the more likely they are to never return

**Platform connection screen layout:**

Each supported platform is shown as a card with:
- Platform logo and name
- Status indicator (Not connected / Connected)
- Connect button
- Brief note on what connecting enables (e.g., "Required for AutoDM")

**Platform connection rule — applies to all plans:**

Every user on every plan (Free, Plus, Pro) can connect all of their social media accounts. There is no limit on how many platforms can be connected. The monthly post limit (12 on Free, 60 on Plus, unlimited on Pro) applies to how many posts are published across those connected platforms — not to how many platforms can be linked.

Example: A Free plan creator can connect Instagram, TikTok, YouTube, Pinterest, and Facebook simultaneously. They can publish up to 12 posts per month and choose which of their connected platforms each post goes to.

**Platforms shown at MVP:**

| Platform | AutoDM | Status at Launch |
|---|---|---|
| Instagram | Yes (primary) | Available |
| YouTube | No | Available |
| TikTok | No | Available |
| Pinterest | No | Available |
| Facebook | No | Available (deferred AutoDM to Phase 2) |

**Recommended connection order shown to creator:**
Instagram first (explicitly called out as required for AutoDM), then any others.

---

### 5.3 Per-Platform OAuth Connection Flow

When the creator clicks Connect on any platform:

**Step-by-step:**

1. Creator clicks "Connect [Platform]"
2. Platform's official OAuth consent screen opens (popup or redirect, depending on platform)
3. Creator reviews the permissions being requested
4. Creator clicks "Authorise" or equivalent
5. Platform redirects back to Sociofy with an authorisation code
6. Sociofy backend exchanges the code for `access_token` and `refresh_token`
7. Tokens are AES-256 encrypted and stored in `social_accounts` table
8. Platform card on connection screen updates to show "Connected" with a green status indicator
9. Creator can connect the next platform or proceed

**Permissions requested (kept minimal):**
- Publishing permissions only (post to platform on behalf of creator)
- Read permissions for analytics and follower data
- Messaging permissions for Instagram (required for AutoDM)
- No permissions beyond what is functionally required

**What happens in the background on connection:**
- `social_accounts` record created: `platform`, `platform_user_id`, `access_token` (encrypted), `refresh_token` (encrypted), `token_expires_at`, `status = connected`
- Initial analytics batch job queued for this creator on this platform
- If Instagram is connected: webhook subscription registered with Meta for comment events on creator's posts

**Failure states during OAuth:**

| Failure | What creator sees | What system does |
|---|---|---|
| Creator denies permission | "Connection cancelled. You can try again any time." | No record created |
| OAuth timeout | "Something went wrong. Please try again." | Log error to Sentry |
| Platform API unavailable | "Platform is temporarily unavailable. Try again in a few minutes." | Log to dead-letter, retry available |
| Invalid token returned | "Connection failed. Please try again." | Log to Sentry with detail |

**Disconnect flow (available later in Settings):**
- Creator clicks Disconnect on any connected platform
- Confirmation dialog shown: "Disconnecting [Platform] will stop all publishing and automations for this platform. Are you sure?"
- On confirm: `social_accounts` status set to `disconnected`, tokens invalidated, all active automations for this platform paused
- Creator can reconnect at any time

---

### 5.4 Post-Connection State

After connecting at least one platform, the creator sees a summary screen showing which platforms are connected and a prominent call-to-action to proceed.

**If Instagram is connected:**
Primary CTA: "Set up your first AutoDM →"
This is the fastest path to activation.

**If Instagram is NOT connected but other platforms are:**
Primary CTA: "Publish your first post →"
Secondary CTA: "Connect Instagram for AutoDM →"

**If no platforms are connected (creator skipped):**
The creator lands on the Dashboard with empty states on all widgets.
A persistent onboarding checklist in the right panel shows:
- [ ] Connect your first platform
- [ ] Publish your first post
- [ ] Set up first AutoDM
- [ ] Review your analytics

This checklist remains visible until all tasks are completed.

---

## 6. Stage 4 — First Value Loop (Activation)

Activation is defined as the first time a creator sees an AutoDM successfully sent to a real commenter on their post. Before this moment, the creator has not fully experienced the product's core value. After it, retention probability increases significantly.

However, not every creator activates through AutoDM first. The following activation paths are ordered by priority.

### 6.1 Activation Path A — AutoDM First (Primary, Highest Value)

**Target time from signup to first AutoDM firing:** Under 10 minutes of active use.

**Pre-condition:** Instagram is connected.

**Step-by-step:**

1. Creator is prompted or navigates to the AutoDM builder
2. They set up a simple automation (see Section 8.2 for full detail)
3. They attach the automation to an existing post or a newly published post
4. Automation goes live
5. A real commenter on that post leaves a comment matching the keyword (or any comment, if no keyword set)
6. Sociofy's webhook receives the comment event from Meta
7. The system checks: keyword match → yes. Already DM'd this user on this post → no. 24-hour window open → yes.
8. DMJob is created and queued
9. AutoDMWorker sends the DM via Instagram Messaging API
10. The creator sees the AutoDM Insights widget increment: "1 AutoDM sent"
11. **Activation achieved.**

**What makes this moment powerful:** The creator set a rule once. A real person commented. A real DM was sent automatically. No action required from the creator. The product worked.

**If the creator's post has no recent comments:** The product team should consider offering a "test mode" or guidance to publish a post and promote it so comments arrive. In the absence of comments, the automation sits idle and the creator does not activate.

---

### 6.2 Activation Path B — First Multi-Platform Publish

**Target time from signup to first published post:** Under 5 minutes.

**Pre-condition:** At least one platform connected.

**Step-by-step:**

1. Creator clicks the "Post" floating action button (FAB) on the dashboard
2. They upload their content (see Section 8.1 for full publishing journey)
3. They select platforms, generate captions, click Publish
4. The post is queued and begins publishing
5. Status updates per platform: Queued → Uploading → Processing → Posted
6. At least one platform shows "Posted"
7. **Partial activation achieved.** (Full activation requires AutoDM firing.)

---

### 6.3 Activation Path C — Link-in-Bio Setup

**Target time:** Under 3 minutes.

**Pre-condition:** Username already claimed at signup.

**Step-by-step:**

1. Creator navigates to Link in Bio section
2. They add their first link (social profile, website, or product)
3. They see the live preview of their page at sociofy.bio/@username
4. They copy the URL and update their Instagram bio
5. **Partial activation achieved.**

This is the lowest-stakes entry path. It delivers immediate visible value (a working link page) but does not constitute full activation as defined by the North Star Metric.

---

### 6.4 The Empty State Problem

The most dangerous moment in the user journey is the post-signup empty state. The creator has just signed up. They land on the dashboard. Everything is blank. No data. No posts. No automations. No metrics.

**Empty state rules:**

Every empty state in the product must:
1. Explain what this section does in one sentence
2. Tell the creator exactly what to do to fill it
3. Provide a direct action button to do that thing immediately

**Specific empty states:**

| Section | Empty state message | CTA |
|---|---|---|
| Dashboard metrics | "Connect your platforms to start seeing your reach and follower data here." | Connect platforms |
| Content library | "You haven't published anything yet. Your posts will appear here after your first publish." | Publish first post |
| AutoDM Insights | "No automations running yet. Set up your first AutoDM to start converting comments." | Set up AutoDM |
| Analytics | "Connect [Platform] to see your analytics here." | Connect platform |
| Link in Bio | "Your bio page is ready. Add your first link to get started." | Add a link |

---

## 7. Stage 5 — The Core Daily Loop

Once a creator is activated, the product must become a habit. The core daily loop is designed to be completed in under 5 minutes so that opening Sociofy feels effortless rather than obligatory.

### 7.1 The Intended Daily Workflow

```
Open Sociofy (30s)
      │
      ▼
Dashboard — check growth trends, platform leaderboard, AutoDM count (30s)
      │
      ▼
Click Post FAB — upload today's content (45s)
      │
      ▼
Select platforms, enter content description, choose tone (30s)
      │
      ▼
Generate Smart Captions — review and edit per-platform (60s)
      │
      ▼
Publish — watch real-time status per platform (20s)
      │
      ▼
(Optional) Add AutoDM automation to new post (60s)
      │
      ▼
Close Sociofy — return to creating content
      │
Total: Under 5 minutes
```

### 7.2 The Dashboard on Return Visits

When the creator returns to Sociofy after the initial setup, the dashboard should feel like a progress report, not a to-do list.

**What the creator sees:**

**Left sidebar:** Navigation, connected platform indicators, persistent Post and AutoDM FABs at the bottom.

**Centre — Metrics panel:**
- Total Reach (aggregated across all platforms, 7 or 30-day toggle)
- Total Followers (aggregated)
- Total Engagement (aggregated)
- Platform leaderboard: platforms ranked by engagement rate. Green up-arrow for platforms growing vs prior period. Red down-arrow for declining.
- Growth graph: clean line chart, 7-day or 30-day view

**Centre — Insights panel:**
- Sociofy Insights widget: Total AutoDMs sent (lifetime), Estimated creator hours saved
- Onboarding checklist (visible until all tasks completed, then hidden permanently)

**Right panel:**
- Creator profile photo, name, niche (inline editable — no navigation to Settings required)
- Calendar widget (future: shows scheduled posts)
- Guided task list if not yet activated

**Analytics data note:** Analytics data is batch-fetched nightly, not in real-time. The creator may see data that is up to 24 hours old. A manual refresh button is available (capped at once per 30 minutes per user to protect platform API rate limits). When a manual refresh is triggered, the creator sees a spinner and the timestamp updates.

---

### 7.3 Returning Creator — Platform Token Expiry

OAuth tokens from social platforms expire periodically. When a token expires:

1. Background job detects expiry during routine token refresh attempt
2. Notification sent immediately: "[Platform] connection has expired. Reconnect to continue publishing and automations."
3. In-app notification appears in Notifications Centre with a one-click Reconnect button
4. If not reconnected, all automations for that platform are paused
5. Publishing to that platform will fail (jobs moved to dead-letter queue with `status = failed`, creator notified)

**Reconnection flow:**
- Creator clicks Reconnect
- Same OAuth flow as initial connection
- On success: new tokens stored, automations resumed, queued failed jobs retried if within retry window

---

## 8. Feature Deep-Dives — Per-Feature Journey

### 8.1 Multi-Platform Publishing Journey

#### Entry Points

The creator can begin a new post from three places:
1. The persistent "Post" floating action button — visible on every page
2. The "Publish first post" button in the empty state of the Content library
3. The onboarding task list CTA

#### Full Publishing Flow

**Step 1 — Media Upload**

The creator lands on the publishing interface. A large drag-and-drop zone occupies the centre.

- Supported file types: MP4, MOV (video), JPG, PNG (image)
- Maximum file size: 4GB
- The creator can drag a file from their desktop, or click to open a file browser
- On mobile: the file picker opens the camera roll

**Upload behaviour:**
- File begins uploading directly to Cloudflare R2 via a presigned URL
- Media does not pass through Sociofy's API servers
- A progress bar shows upload percentage
- The creator can continue filling out other fields while upload completes in background
- Upload completes when the progress bar reaches 100% and a thumbnail preview appears

**Validation (client-side only — file is never rejected, only warned):**
- Unsupported file type → warning banner: "This file type may not be supported on all platforms. Check platform requirements."
- File exceeds platform-specific limits → warning per platform: "This file may be too large for [Platform]. It will still be attempted."
- No modification is made to the file under any circumstances

**Step 2 — Platform Selection**

Below the upload zone, platform toggles appear for each connected platform. All connected platforms appear here regardless of the creator's plan tier — the plan's post limit governs how many times the creator can publish per month, not which platforms they can publish to in a single post.

- Each platform is shown as an icon-based toggle button
- "Select All" option available
- Selected platforms are visually highlighted; deselected are dimmed
- If a platform is not connected, it appears greyed out with a "Connect" link

**Rule:** The Publish button remains disabled until at least one platform is selected.

**Step 3 — Caption Context Input**

A text area prompts the creator: "Describe your content — what is it about, what should the audience do?"

- Maximum 2,000 characters
- Character count shown in real-time
- This input is the source material for AI caption generation
- The creator does not need to write the final caption here — they are describing the content to the AI

**Step 4 — Tone Selection (Optional)**

Three tone buttons appear:
- **Punchy** — short, direct, hook-first
- **Balanced** — conversational, neutral
- **Storytelling** — longer, narrative-driven

Default: Balanced. Creator can change at any time before generating.

**Step 5 — Generate Smart Captions**

Creator clicks "Generate Smart Captions".

**What happens:**
- Button enters loading state: "Generating captions..."
- Request sent to AI queue (GPT-4o-mini primary, Gemini 2.0 Flash fallback)
- AI generates one caption per selected platform simultaneously
- Each caption is tailored to the platform's content culture, length norms, and tone expectations
- Results return and populate a tabbed caption preview area

**Per-platform caption details generated:**

| Platform | Style | Length |
|---|---|---|
| Instagram | Conversational, emoji-rich | 150–300 characters |
| TikTok | Hook-first, punchy | 50–150 characters |
| YouTube | Keyword-structured | 500–1,000 characters |
| Pinterest | Aesthetic, descriptive | 200–500 characters |
| Facebook | Conversational, friendly | 200–400 characters |

**AI failure fallback:**
If GPT-4o-mini fails, request automatically routes to Gemini 2.0 Flash. If both fail (extremely rare): "Caption generation is temporarily unavailable. You can write your captions manually below." — the caption fields remain editable.

**Step 6 — Review and Edit Captions**

The caption preview area shows one tab per selected platform. The creator:
- Reads each generated caption
- Edits any caption directly in the tab (all captions are fully editable text fields)
- Can regenerate a specific platform's caption if unsatisfied (uses one AI caption credit from their plan)
- Character count shown per platform with a coloured indicator (green = within optimal range, yellow = slightly over, red = exceeds platform limit)

**Step 7 — Publish**

Creator clicks "Publish".

**What happens (user-facing):**
- A per-platform status tracker appears: each platform shows "Queued"
- Statuses begin updating: Queued → Uploading → Processing → Posted (or Failed)
- Each platform updates independently — one failure does not affect others

**What happens (system):**
- Post record created in Supabase with `status = scheduled`
- One PostJob enqueued per selected platform into `posting_queue`
- PostWorkers pick up jobs and stream media from Cloudflare R2 to each platform API
- Pro-tier jobs processed first; Free-tier jobs may wait a few seconds under heavy load
- On success: `post_platforms` status updated to `posted`, `platform_post_id` stored
- On failure: automatic retries at 30s, 2min, 10min, 30min intervals
- After all retries: status set to `failed`, moved to dead-letter queue, creator notified

**Background processing:**
The creator does not need to keep the publishing interface open. They can dismiss it and the publish continues. A notification is sent when all platforms complete (success or failure).

**Post-publish state:**
The new post appears in the Content library with per-platform status badges. Clicking the row opens the Post Detail Page.

---

#### Failure Handling During Publishing

| Failure type | Creator experience | System action |
|---|---|---|
| One platform fails, others succeed | Per-platform status shows red "Failed" for that platform. Others show green "Posted". Creator sees specific error message. | Failed job retried 4 times. After final failure: dead-letter queue, creator notified with retry option. |
| All platforms fail | All statuses show red "Failed". Error summary shown. | All jobs retried. Creator notified. Manual retry option available from Content library. |
| Upload to R2 fails | "Upload failed. Please check your connection and try again." | No PostJobs created. Creator can retry from the same interface. |
| Platform API is down | "Instagram is currently unavailable. Your post will be retried automatically." | Job enters retry cycle. Creator does not need to do anything. |

---

### 8.2 AutoDM Automation Journey

AutoDM is the highest-value feature in Sociofy and the primary activation event.

#### Pre-conditions
- Instagram account must be connected
- Meta webhook subscription must be active for the creator's posts

#### Entry Points
1. "Set up AutoDM" FAB — persistent on every page
2. "Add Automation" button on a specific post in the Content library
3. Onboarding task list
4. Post Detail Page — "Add Automation" button in the automation section

#### Full AutoDM Builder Flow

**Step 1 — Select Trigger Type**

The creator sees visual cards (not dropdowns) for each trigger type:

| Trigger | Description |
|---|---|
| Comment on post or Reel | Someone comments on a specific post or any post |
| Story reply | Someone replies to your story |
| Incoming DM | Someone sends you a DM containing a keyword |
| Post DM (creator-initiated) | Creator manually triggers a DM sequence |
| Live stream comment | Someone comments during a live stream |

Creator selects one. The most common and recommended: **Comment on post or Reel**.

**Step 2 — Select Target Post**

If the trigger is "Comment on post or Reel":
- Creator can select a specific post (searchable from their Content library)
- Or select "All posts" — automation applies to every post the creator publishes

**Plan restriction:** Free plan is limited to 1 active automation. If the creator already has one active automation and tries to create another, they see an inline upgrade prompt: "Upgrade to Pro for unlimited automations."

**Step 3 — Set Comment Condition**

Creator chooses:
- **Any comment** — any comment on the target post triggers the automation
- **Specific keyword(s)** — only comments containing the specified keyword(s) trigger it

For specific keywords:
- Free plan: 1 keyword only
- Plus plan: multiple keywords
- Pro plan: unlimited keywords

Keywords are entered in a tag-style input. As the creator types and presses Enter or comma, the keyword becomes a tag. Tags can be deleted individually.

**Important note on matching:** Keyword matching is exact word match, not partial match. It is not case-sensitive. A keyword of "link" will match "I want the link" but not "linking".

**Step 4 — Comment Auto-Reply (Optional)**

Toggle: "Also reply to the comment publicly"

If enabled, the creator writes a public comment reply that will appear below the triggering comment.

- Free plan: 1 reply variation
- Plus and Pro plans: up to 3 rotated variations

Multiple variations are used to avoid spam detection — the system rotates through them rather than sending the same reply repeatedly.

**Step 5 — Compose the DM**

The DM message is the most important part of the automation. The creator writes the message that will be sent to every commenter who matches the rule.

- Plain text field
- Optional link button: creator adds a button label ("Get the resource", "Download here") and a destination URL
- The link button appears as a tappable button in the DM on Instagram

**Free plan:** DM will include "Sent via @Sociofy" at the end of the message. This is the only AutoDM watermark. There are no watermarks on published posts under any plan.

**Plus and Pro plans:** Watermark removable in automation settings.

**Character guidance:** The DM should be direct and immediately useful. Creators are encouraged to lead with the value, not with pleasantries.

**Step 6 — Review Automation Flow**

Before launching, the creator sees a visual flowchart preview:

```
Comment detected on [Post Name]
         │
         ▼ (if keyword matches / any comment)
Public reply sent: "[Reply text]"   ← (if enabled)
         │
         ▼
DM sent to commenter: "[DM preview]"
         [Button: Get the resource →]
```

This makes the logic visible and gives the creator a chance to catch mistakes before going live.

**Step 7 — Start Automation**

Creator clicks "Start Automation".

A confirmation screen appears acknowledging the automation is now active.

**System actions:**
- `automations` record created: `status = active`, trigger type, keyword(s), reply text, DM text stored
- Automation linked to the specified post (or set to null for "all posts")
- WebhookWorker begins checking incoming comment webhook events against this automation's rules

**Post-creation controls:**
- **Pause** — automation stops processing new comments temporarily
- **Resume** — automation resumes
- **Edit** — creator can modify keyword, DM text, or reply (takes effect immediately for future events)
- **Stop** — automation deactivated permanently (a new one must be created to restart)

---

#### AutoDM Runtime Journey (What Happens When a Comment Arrives)

This is the system journey, not the creator's journey — but understanding it helps the product team ensure the creator's experience is reliable.

```
Real person comments on creator's Instagram post
                │
                ▼
Meta Graph webhook fires to Sociofy endpoint
                │
                ▼
Webhook payload verified against Meta app secret signature
                │
         Valid? ├── NO → Payload rejected, logged to abuse_events. End.
                │
               YES
                │
                ▼
Payload enqueued as AutomationEvent in webhook_queue
                │
                ▼
WebhookWorker dequeues event
                │
                ▼
Check: Does an active automation exist for this post?
                │
         Found? ├── NO → Event logged as unmatched. End.
                │
               YES
                │
                ▼
Check: Does comment contain keyword? (or is rule set to "any comment"?)
                │
         Match? ├── NO → Event logged. End.
                │
               YES
                │
                ▼
Check: Has this commenter already received a DM for this post?
(deduplication: unique on post_id + comment_user_id)
                │
  Already DMd? ├── YES → Duplicate. Do not send. End.
                │
               NO
                │
                ▼
Check: Is the 24-hour messaging window open for this user?
(Instagram rule: creator can only DM users who have messaged or engaged in the last 24 hours)
                │
    Window open?├── NO → Event logged. DM not sent. End.
                │
               YES
                │
                ▼
Create DMJob in dm_queue with message text, recipient, priority
                │
                ▼
AutoDMWorker checks Redis rate controller before sending:
  - Global cap: ≤200 DMs/hour across all creators
  - Per-creator cap: ≤30 DMs/minute
                │
  Within limit? ├── NO → DMJob paused, queued for next available window. No DMs lost.
                │
               YES
                │
                ▼
AutoDMWorker calls Instagram Messaging API → DM delivered
                │
                ▼
Success logged to dm_history and analytics_daily
Creator's AutoDM Insights widget incremented by 1
```

---

#### AutoDM Insights

After automations are running, the creator can navigate to the AutoDM Insights section to see:

- Total AutoDMs sent (lifetime)
- Monthly breakdown
- Active automations count and per-automation status
- Per-automation drill-down: DMs sent, trigger keyword performance, link click rate
- Followers gained through AutoDM (attribution model — estimated, not exact)

---

### 8.3 AI Smart Captions Journey

AI Smart Captions is embedded inside the publishing flow (Step 5 of Section 8.1) but can also be used independently to draft captions without publishing.

#### Journey Within Publishing

This is covered in detail in Section 8.1, Steps 3–6.

#### Caption Credit Tracking

Each plan has a monthly AI caption credit allocation:

| Plan | Monthly caption credits |
|---|---|
| Free | 20 |
| Plus | 200 |
| Pro | Unlimited |

**What counts as one credit:** One generation request for one platform. If the creator generates captions for 3 platforms simultaneously, that uses 3 credits.

**Credit exhaustion:**
When a creator approaches their monthly limit (at 80% and 100%), they see an inline notification:
- At 80%: "You've used 16 of your 20 AI caption credits this month. 4 remaining."
- At 100%: "You've reached your caption limit for this month. Credits reset on [date]. Upgrade to Pro for unlimited captions." — with a direct upgrade link.

On the Free plan, when credits are exhausted, the "Generate Smart Captions" button is disabled. The creator can still type captions manually in the caption fields.

**Credit reset:** Credits reset on the first day of each calendar month.

---

### 8.4 Link-in-Bio Journey

#### Initial Setup (At Signup)

The username is claimed at signup. The link-in-bio page is created immediately with the claimed username. The page is live at `sociofy.bio/@username` from the moment the username is claimed, even before any links are added.

#### Adding and Managing Links

The creator navigates to Link in Bio in the left sidebar.

**What they see:**
- Their claimed URL displayed prominently at the top (with a copy button and a direct-open link)
- A live preview panel showing how the page looks right now
- A list of their current links (empty at first)
- An "Add link" button

**Adding a link:**

1. Creator clicks "Add link"
2. A form appears with two fields: Link title and URL
3. Creator fills in both and saves
4. The link appears in the list and in the live preview immediately

**Managing links:**
- **Reorder:** Links can be dragged to reorder their position on the page. The live preview updates in real-time.
- **Edit:** Click any link to edit the title or URL
- **Delete:** Each link has a delete button with a single-click confirm

**Link limits:** Unlimited on all plans.

#### Free Plan — "Powered by Sociofy" Branding

On the Free plan, a "Powered by Sociofy" label appears at the bottom of the creator's bio page. This is the only branding element on the page. It links to sociofy.bio.

The creator sees a notice in the Link in Bio management page: "Remove the Sociofy branding from your page by upgrading to Pro."

#### Paid Plans — Branding Removal

On Plus and Pro plans, the "Powered by Sociofy" label does not appear. The bio page is fully clean.

**Branding toggle:** Visible in Link in Bio management for paid users. When the toggle is switched off, the branding disappears from the public page immediately.

#### Public Bio Page

`sociofy.bio/@username` is a publicly accessible page. It is:
- SEO-indexed (appears in Google search results for the creator's name over time)
- Accessible via `sociofy.bio/@username` and `sociofy.bio/username` (both formats work)
- Permanently tied to the creator's account
- Never taken away, even on the Free plan

**What the public sees on the page:**
- Creator's profile photo and display name
- All links the creator has added, in their chosen order
- (Free plan only) "Powered by Sociofy" footer

---

### 8.5 Analytics Journey

#### First View — No Data State

When the creator first connects a platform, analytics data is not immediately available. The batch job runs nightly. The first data the creator sees will be fetched during the next nightly batch.

**What they see on first visit:**
"Analytics are being fetched. Your data will appear here within 24 hours." — along with a timestamp of when data was last synced.

A manual refresh button is available. Clicking it queues an immediate batch fetch for this creator on all connected platforms. This can be done once every 30 minutes.

#### Ongoing Analytics Experience

**Dashboard view (summary):**
- Total Reach, Total Followers, Total Engagement — aggregated across all platforms
- Growth graph (7-day or 30-day, toggle between them)
- Platform leaderboard: platforms ranked by engagement rate with directional arrows

**Full Analytics section:**
- Tab per platform: Instagram | YouTube | TikTok | Pinterest | Facebook
- Per-platform metrics: Reach, Followers, Engagement, trend graphs
- Cross-platform comparison view
- Time toggles: 7-day, 30-day

**Disconnected platform:**
If the creator visits the analytics tab for a platform they have not connected, they see: "Connect your [Platform] account to view analytics here." with a direct Connect button.

#### Sociofy Insights Widget

A dedicated widget on the dashboard (separate from platform analytics) shows:
- Total AutoDMs sent (lifetime + this month)
- Estimated creator hours saved (calculated based on post count × average manual post time)

This widget is intentional. It reinforces the utility value of the platform by showing the creator what Sociofy has done for them, not just what it tracks.

---

## 9. Plan Tier Journeys

### 9.1 Free Plan Journey

The Free plan is the entry point for all creators. It is fully functional for a creator who is just starting out or wants to evaluate the product before committing.

**Free plan limits:**
- Connect all supported social media accounts (no limit on connections)
- 12 posts per month — published to any combination of connected platforms
- 20 AI caption credits per month
- Unlimited automations (1 keyword trigger per automation)
- AutoDM up to 10,000 messages per month
- Link-in-bio with "Powered by Sociofy" branding
- Analytics (7-day view)
- AutoDM watermark: "Sent via @Sociofy" on all DMs

**The Free plan experience:**

The creator uses the product normally until they approach or hit a limit. Limits are communicated progressively — not as hard walls, but as nudges.

**Posts limit nudge sequence:**
- At 8/12 posts used: soft banner in the publishing interface — "8 of 12 posts used this month."
- At 11/12 posts: more prominent notice — "1 post remaining this month."
- At 12/12: Publish button disabled. Inline message: "You've used all 12 posts this month. Credits reset on [date], or upgrade to Pro for unlimited posts."

**AI captions limit:**
- Same nudge sequence at 16/20 and 20/20

**The conversion trigger:** The limit itself is the conversion trigger. No artificial urgency is added. When a creator can no longer post because they have hit the monthly limit, they are already invested enough in the product that upgrading is a natural next step.

---

### 9.2 Upgrade Journey — Free to Pro

**Entry points to upgrade:**

The creator encounters an upgrade prompt in one of the following situations:
1. They hit the monthly post limit (12 posts)
2. They hit the monthly caption limit (20 captions)
3. They try to create a second automation while already at their limit
4. They try to add a second keyword to an automation (Free is limited to 1 per automation)
5. They want to remove the AutoDM watermark
6. They navigate to Settings → Billing and choose to upgrade

**Upgrade flow:**

1. Creator encounters an upgrade prompt or navigates to Settings → Billing
2. They see the plan comparison: Free vs Pro (Plus is also visible here on the pricing page)
3. They click "Upgrade to Pro"
4. Payment screen appears:
   - Indian users: Razorpay payment form (card, UPI, netbanking)
   - International users: Stripe payment form (card)
   - Region is detected by billing address or card issuing country
5. Creator enters payment details and confirms
6. Payment processed
7. Account `plan_tier` updated to `pro` immediately
8. All Pro features unlocked instantly (no waiting, no page reload required)
9. Confirmation email sent
10. Dashboard refreshes showing Pro badge on profile

**What changes immediately on upgrade:**
- Post limit removed (unlimited)
- Caption limit removed (unlimited)
- Automation limit removed (unlimited automations, unlimited keywords)
- AutoDM watermark removed (creator must toggle this off in each automation's settings)
- Analytics upgraded to 30-day view with advanced data
- Queue priority elevated to Highest
- "Powered by Sociofy" branding toggle appears in Link in Bio management

**Failed payment:**
- Card declined → "Payment failed. Please check your card details or try a different payment method."
- No partial upgrade — account remains on Free until payment succeeds

---

### 9.3 Plus Plan Journey

The Plus plan ($4.99/mo) is not featured on the landing page or in any marketing material. It is visible only on the dedicated /pricing page.

**Who finds the Plus plan:**
A creator who navigates directly to the pricing page and decides Pro ($14.99/mo) feels like more than they need right now, but they want more than Free.

**Plus plan limits:**
- 60 posts per month
- 200 AI captions per month
- Multiple automations, multiple keyword triggers
- AutoDM up to 25,000 messages per month
- Link-in-bio without branding
- Full analytics (7-day and 30-day)
- AutoDM watermark: removable
- Standard email support
- Elevated queue priority

**Upgrade to Plus:**
Identical payment flow to upgrading to Pro.

**Plus plan creator experience:**
Functionally similar to Pro with quantitative limits on posts and captions. The creator hits limits only at scale (60 posts/month is 2 posts/day — more than most creators post). For creators who hit Plus limits, the natural next step is Pro.

---

## 10. Error & Edge Case Journeys

### 10.1 Publishing Failures

**Partial publish (some platforms succeed, some fail):**

The creator publishes to 3 platforms. Instagram succeeds. TikTok succeeds. YouTube fails after all retries.

What the creator sees:
- Post in Content library shows a "Partial" status badge
- Clicking the post opens Post Detail Page
- YouTube shows red "Failed" status with the error detail (e.g., "File exceeds YouTube's maximum duration")
- A "Retry" button is available specifically for the failed platform

**Total publish failure:**

All platforms fail. The creator receives an in-app notification and an email notification. The post in Content library shows "Failed". A "Retry all" button is available.

**Creator action for retry:**
- Creator clicks Retry (or Retry all)
- A new PostJob is enqueued for the failed platform(s)
- The retry behaves identically to the original publish attempt

---

### 10.2 AutoDM Not Firing

If a creator reports that their AutoDM is not firing as expected, the likely causes are:

1. **Keyword not matching** — The commenter did not use the exact keyword. Matching is case-insensitive but exact. "links" does not match "link".
2. **Commenter already DM'd** — Deduplication is active. Each unique commenter only receives one DM per post.
3. **24-hour window closed** — The commenter's engagement window has expired.
4. **Rate limit reached** — DMs are queued, not dropped. They will send when the rate resets (within 1–2 minutes at most).
5. **Automation is paused** — The creator paused the automation and forgot.
6. **Instagram API disruption** — Webhook events stopped arriving from Meta. System alerts the creator in Notifications.

**Creator experience:**
AutoDM Insights shows "DMs sent" count. If the count is not incrementing and the creator expects it to, they can check the per-automation status in AutoDM Insights, which shows: Active, DMs sent today, last event received.

---

### 10.3 Platform API Disruption

If a social platform's API goes down (Instagram, TikTok, YouTube, etc.):

1. PostWorkers detect API failures during job execution
2. Retry cycle begins (30s, 2min, 10min, 30min)
3. If all retries fail: job moved to dead-letter queue, creator notified
4. Prometheus/Grafana dashboards alert the Sociofy engineering team to the spike in failures
5. Sentry captures error details for each failed job

**Creator experience:**
- An in-app notification: "[Platform] is currently experiencing issues. Your post will be retried automatically. No action needed."
- The platform's status in the dashboard shows a yellow "disrupted" indicator
- AutoDM automations for the affected platform are temporarily paused (webhooks not arriving)
- When the platform API recovers, queued jobs resume automatically

**Graceful degradation principle:** One platform failing never affects other platforms. A creator who publishes to 4 platforms and one fails will still see 3 successful posts. The failure is isolated.

---

### 10.4 Creator Deletes Their Account

**Account deletion flow:**

1. Creator navigates to Settings → Profile → Delete account
2. Confirmation prompt: "This will permanently delete your account, all published post records, automations, analytics history, and your sociofy.bio/@username page. This cannot be undone."
3. Creator must type "DELETE" to confirm
4. On confirmation:
   - Account `status` set to `deleted`
   - Cascade delete: SocialAccounts, Posts, Automations, DMHistory, bio_pages, analytics_daily, session_logs
   - All active OAuth tokens invalidated
   - All active automations stopped
   - All queued PostJobs cancelled
   - Username becomes available for reclaim by another user
   - GDPR data export available on request before deletion is finalised

**GDPR data export (available before deletion):**
Creator can request a full data export from Settings → Privacy → Export my data. This generates a downloadable package of all their data: posts, automations, analytics, DM history.

---

## 11. Notification & Re-engagement Journey

### 11.1 Notification Types

All notifications appear in the Notifications Centre (bell icon in the header) and as in-app banners. Email notifications are sent for high-priority events.

| Notification | Trigger | Channel |
|---|---|---|
| Post published successfully | All platforms complete | In-app |
| Post partially failed | One or more platforms fail after retries | In-app + Email |
| Post fully failed | All platforms fail after retries | In-app + Email |
| Platform connection expired | Token expiry detected | In-app + Email |
| AutoDM error | Keyword matched but DM failed to send | In-app |
| Platform API disruption | Spike in API failures detected | In-app |
| Upgrade prompt | Plan limit approached | In-app |
| Plan limit reached | Hard limit hit | In-app |
| Successful upgrade | Payment confirmed | In-app + Email |

### 11.2 Email Notification Rules

- Maximum 2 marketing emails per month
- Transactional emails (receipts, failure alerts, connection expiry) are not subject to this limit
- Creator can manage email preferences in Settings → Notifications
- Unsubscribe from marketing emails available in every marketing email footer

### 11.3 Re-engagement Journey (Inactive Creator)

If a creator signs up but does not return after their first session:

**Day 3 — Reminder email:**
"You connected [Platform] — your dashboard is waiting for you."
Direct link to dashboard.

**Day 7 — Prompt email (if still inactive):**
"Here's what's happened since you signed up: [X AutoDMs could have been sent | Your analytics are ready to view]"

**Day 14 — Final re-engagement (if still inactive):**
No email. Sociofy respects creator attention. Over-emailing is a product DON'T.

**What Sociofy does not do:**
- No push notifications in the browser unless the creator explicitly opts in
- No SMS re-engagement messages
- No countdown timers or artificial urgency in re-engagement emails
- No dark patterns

---

## 12. Account Management Journey

### 12.1 Settings Overview

Settings is accessible from the left sidebar. It is divided into four sections.

**Profile**
- Edit display name
- Edit creator niche (free-text field)
- Upload or change profile photo
- Changes save immediately (no "Save" button required — auto-saves on blur)

**Social Accounts**
- Each connected platform shown with its connection status
- Status indicators: Connected (green), Expired (yellow), Disconnected (grey)
- Connect / Reconnect / Disconnect button per platform
- Disconnecting requires confirmation dialog

**Billing**
- Current plan displayed
- Monthly renewal date
- Payment method on file (last 4 digits only shown)
- Payment history (downloadable invoices)
- Upgrade / Downgrade options
- Cancel subscription option (account reverts to Free at end of billing period — data is retained)

**Sessions**
- Active sessions list: device type, browser, IP address, last active timestamp
- "Log out of this device" per session
- "Log out of all devices" — invalidates all JWT tokens
- Login history: last 30 logins with timestamp, device, and IP

### 12.2 Password Reset Journey

For email-signup accounts:

1. Creator clicks "Forgot password" on the login screen
2. Enters their email address
3. System sends a password reset link via Resend
4. Creator clicks the link (valid for 60 minutes)
5. New password form appears
6. Creator sets new password
7. All existing sessions invalidated (forced re-login on all devices)
8. Confirmation email sent

**If reset link expires:**
"This link has expired. Request a new one." — with a link back to the forgot password flow.

### 12.3 Two-Factor Authentication (2FA)

2FA is required for all accounts post-signup.

**For Google OAuth accounts:** Google's own 2-step verification covers this. No additional 2FA required within Sociofy.

**For email accounts:** Phone OTP (collected at signup) serves as 2FA. On each login:
1. Creator enters email and password
2. System sends OTP to registered mobile number
3. Creator enters 6-digit OTP
4. Session created on success

TOTP (authenticator app) can be enabled in Settings → Security for email accounts that prefer it.

---

## 13. Retention & Ecosystem Lock-In Journey

A creator who stays with Sociofy long-term does so not because it is difficult to leave, but because leaving creates genuine friction and loss. The following accumulate over time.

### 13.1 Username Lock-In

The creator's sociofy.bio/@username is shared everywhere — their Instagram bio, YouTube about page, TikTok bio, every piece of content that has ever mentioned it. Leaving Sociofy means the URL goes dead. Every link that has ever pointed to that page breaks. The cost of leaving is proportional to how long the creator has used the platform.

**Creator action required to mitigate:** Update their bio URL on every platform, every time a link has been shared. This is a significant operational effort.

### 13.2 Publishing History Lock-In

Every post ever published through Sociofy is stored in the Content library: thumbnails, captions per platform, engagement metrics, automation links. This is the creator's complete publishing record. Leaving means losing access to this archive.

### 13.3 AutoDM Configuration Lock-In

Active automations represent rules the creator spent time configuring. They are generating results daily. Stopping and recreating them elsewhere is not trivial — it requires learning a new tool, re-creating every rule, and a period of inactivity while the new setup is tested.

### 13.4 Analytics History Lock-In (Phase 3+)

Cross-platform performance data is only available in Sociofy's analytics. No other tool aggregates it in the same way. Leaving deletes the historical benchmarks. The creator loses the ability to compare their current performance against their past performance on a cross-platform basis.

### 13.5 AI Voice Learning Lock-In (Phase 3+)

Beginning in Phase 3, the AI caption system analyses each creator's caption history to learn their personal voice — vocabulary, emoji patterns, sentence structure, tone. The longer a creator uses Sociofy, the more personalised and accurate the AI captions become. This personalisation data is non-transferable. Leaving resets to generic AI output.

---

## 14. Emotional Journey Map

This section maps the creator's emotional state at each stage of the journey. Understanding the emotional arc helps product and design teams make decisions that meet creators where they are.

| Stage | Action | Emotional State | Risk |
|---|---|---|---|
| Discovery | Hears about Sociofy from a trusted creator | Curious, cautiously optimistic | Scepticism — "is this actually good?" |
| Landing page | Reads about the product | Interested but evaluating | If the page does not immediately answer their need, they leave |
| Signup | Clicks sign up | Committed enough to try | Friction in signup will cause drop-off |
| Username claim | Claims their username | Ownership — "this is mine now" | Low risk — high moment of positive emotion |
| Onboarding | Watches 3 slides | Slightly impatient but oriented | Boredom if too long |
| Platform connection | Connects Instagram | Slightly anxious — "is this safe?" | Trust must be established here — official OAuth, clear permissions |
| First publish | Publishes to 3 platforms at once | Satisfaction | If all posts fail, trust is damaged |
| AutoDM setup | Builds first automation | Mild confusion (new concept) → Growing confidence | Wizard must be simple — complexity will cause abandonment |
| First AutoDM fires | Sees "1 AutoDM sent" | Delight — the product worked without them | If this does not happen in the first session, engagement drops sharply |
| Daily use | Returns the next day | Comfortable, habitual | Nothing. Habit is formed. |
| Hits post limit | Cannot publish (Free) | Mild frustration | This is the upgrade trigger — frustration must convert to motivation, not resentment |
| Upgrades | Pays for Pro | Relief — back to full capability | Payment friction must be zero |
| Long-term | Uses daily for months | Dependence — "I can't imagine managing without this" | Platform outages or feature regressions destroy trust at this stage |

---

## 15. Journey Metrics & Success Signals

These are the signals that indicate a creator is progressing through the journey correctly, and the numbers that matter.

### 15.1 Stage-by-Stage Success Metrics

| Stage | Key Metric | Target |
|---|---|---|
| Discovery | Arriving creators who reach signup page | Tracked via PostHog |
| Signup | Signup completion rate (landed → account created) | > 60% |
| Username claim | % of signups who claim a username | > 95% (it is inline with signup) |
| Platform connection | % of signups who connect at least 1 platform within 24 hours | > 70% |
| Instagram connection specifically | % of signups who connect Instagram within 24 hours | > 50% |
| First publish | % of creators who publish at least 1 post within 7 days | > 50% |
| First AutoDM | % of creators who fire at least 1 AutoDM within 7 days | > 40% |
| Activation | % of creators who publish AND fire AutoDM within 30 days | > 35% |
| Day-7 retention | % of creators still active 7 days after signup | > 50% |
| Day-30 retention | % of creators still active 30 days after signup | > 35% |
| Free → Pro conversion | % of Free plan users who upgrade to Pro | > 8% at 90 days |

### 15.2 The North Star Metric

**Active paying creators who have both published at least one post AND fired at least one AutoDM in the last 30 days.**

This is the single number that tells the team whether the product is working. It captures:
- The creator is using multi-platform publishing (core product 1)
- The creator is using AutoDM (core product 2)
- The creator is a paying user (business health)
- The creator was active this month (retention)

A creator who has only published, or only set up AutoDM, is not fully activated. Both must be true.

### 15.3 Failure Signals to Monitor

| Signal | What it means | Response |
|---|---|---|
| Creator signs up but connects 0 platforms | Onboarding did not motivate connection | Review onboarding copy and CTA design |
| Creator connects platform but never publishes | They did not understand the publishing flow | Review empty state and FAB visibility |
| Creator publishes but never sets up AutoDM | They are underutilising the core differentiator | Improve AutoDM prompts on Content library |
| Creator sets up AutoDM but it never fires | Their post has no comments OR keyword not matching | Consider test mode, better keyword guidance |
| Creator hits post limit but does not upgrade | Upgrade prompt is not compelling | Review copy and placement of upgrade prompt |
| Creator connects Instagram then disconnects | OAuth felt unsafe or intrusive | Review permissions copy on OAuth screen |
| Creator signs up, claims username, never returns | Username was the only need OR onboarding lost them | Improve post-username-claim momentum |

---

*This document is internal and confidential. It is a reference for product, engineering, and design decisions. It is not marketing copy and should not be used as such.*

---

**SOCIOFY — User Journey Document**  
*Internal Reference | Confidential*  
sociofy.bio | sociofy.ai
