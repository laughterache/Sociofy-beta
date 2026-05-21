// ═══════════════════════════════════════════════════════════
// Platforms Route — Social Account Connections
// GET /api/platforms/:platform/connect   → redirects to OAuth
// GET /api/platforms/:platform/callback  → handles OAuth return
// GET /api/platforms/status              → connected platforms
// ═══════════════════════════════════════════════════════════

import { Router, Request, Response } from 'express';
import { google } from 'googleapis';
import { supabase } from '../lib/supabase';
import { encryptToken } from '../lib/encryption';
import { requireAuth, AuthRequest } from '../middleware/auth';
import crypto from 'crypto';

const router = Router();

const redirectUri = process.env.PLATFORM_REDIRECT_BASE || 'http://localhost:4000/api/platforms';
// STATE_SECRET is validated at server startup (see index.ts validateEnv()).
// Do NOT use a fallback here — if missing, the createSignedState / verifySignedState
// calls below will fail safely at runtime.
const STATE_SECRET = process.env.STATE_SECRET!;

// ─── HMAC State Helpers ────────────────────────────────────

function createSignedState(userId: string): string {
  const payload = JSON.stringify({
    userId,
    nonce: crypto.randomBytes(16).toString('hex'),
    ts: Date.now(),
  });
  const sig = crypto.createHmac('sha256', STATE_SECRET).update(payload).digest('hex');
  return Buffer.from(JSON.stringify({ payload, sig })).toString('base64url');
}

function verifySignedState(state: string): { userId: string } {
  let parsed: { payload: string; sig: string };
  try {
    parsed = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'));
  } catch {
    throw new Error('Invalid state: could not parse');
  }

  const expectedSig = crypto.createHmac('sha256', STATE_SECRET).update(parsed.payload).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(parsed.sig))) {
    throw new Error('Invalid state: signature mismatch');
  }

  const data = JSON.parse(parsed.payload);

  // Reject states older than 10 minutes (anti-replay)
  if (Date.now() - data.ts > 10 * 60 * 1000) {
    throw new Error('Invalid state: expired');
  }

  return { userId: data.userId };
}

// ─── Google (YouTube) Client ───────────────────────────────
function getGoogleClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    `${redirectUri}/youtube/callback`
  );
}

// ─── /status ───────────────────────────────────────────────
router.get('/status', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('social_accounts')
      .select('platform, platform_user_id, status')
      .eq('user_id', req.userId);

    if (error) throw error;
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: 'db_error', message: err.message });
  }
});

// ─── /connect ──────────────────────────────────────────────
router.get('/:platform/connect', requireAuth, (req: AuthRequest, res: Response) => {
  const { platform } = req.params;

  if (platform === 'youtube') {
    const oauth2Client = getGoogleClient();
    const state = createSignedState(req.userId!);
    const authorizeUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      state,
      scope: [
        'https://www.googleapis.com/auth/youtube.upload',
        'https://www.googleapis.com/auth/yt-analytics.readonly',
        'https://www.googleapis.com/auth/youtube.readonly',
      ],
    });
    res.json({ url: authorizeUrl });
    return;
  }

  res.status(400).json({ error: 'unsupported_platform', message: `Platform ${platform} is not supported yet` });
});

// ─── /callback ─────────────────────────────────────────────
router.get('/:platform/callback', async (req: Request, res: Response) => {
  const { platform } = req.params;
  const { code, state, error } = req.query;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  if (error) {
    res.redirect(`${frontendUrl}/dashboard/settings?error=connection_failed`);
    return;
  }

  try {
    if (!state) throw new Error('Missing state parameter');

    // Verify HMAC signature and extract userId
    const { userId } = verifySignedState(state as string);
    if (!userId) throw new Error('Missing userId in state');

    if (platform === 'youtube') {
      const oauth2Client = getGoogleClient();
      const { tokens } = await oauth2Client.getToken(code as string);
      oauth2Client.setCredentials(tokens);

      const youtube = google.youtube({ version: 'v3', auth: oauth2Client });
      const channelRes = await youtube.channels.list({ part: ['snippet'], mine: true });

      let platformUserId = 'unknown';
      if (channelRes.data.items && channelRes.data.items.length > 0) {
        platformUserId = channelRes.data.items[0].id!;
      }

      // Ensure public.users row exists
      const { data: existingUser } = await supabase.from('users').select('id').eq('id', userId).maybeSingle();
      if (!existingUser) {
        const { data: { user: authUser } } = await supabase.auth.admin.getUserById(userId);
        await supabase.from('users').insert({
          id: userId,
          email: authUser?.email || '',
          name: authUser?.user_metadata?.full_name || authUser?.email?.split('@')[0] || 'Creator',
          plan_tier: 'free',
        });
      }

      const encAccess = encryptToken(tokens.access_token!);
      const encRefresh = tokens.refresh_token ? encryptToken(tokens.refresh_token) : undefined;
      const tokenExpiresAt = tokens.expiry_date
        ? new Date(tokens.expiry_date).toISOString()
        : new Date(Date.now() + 3500 * 1000).toISOString();

      const { error: dbError } = await supabase.from('social_accounts').upsert({
        user_id: userId,
        platform: 'youtube',
        platform_user_id: platformUserId,
        access_token_enc: encAccess.encrypted,
        access_token_iv: encAccess.iv,
        refresh_token_enc: encRefresh ? encRefresh.encrypted : null,
        refresh_token_iv: encRefresh ? encRefresh.iv : null,
        token_expires_at: tokenExpiresAt,
        status: 'connected',
        connected_at: new Date().toISOString(),
      }, { onConflict: 'user_id,platform' });

      if (dbError) throw dbError;

      res.redirect(`${frontendUrl}/dashboard/settings?connected=youtube`);
      return;
    }

    res.redirect(`${frontendUrl}/dashboard/settings?error=unsupported_platform`);
  } catch (err) {
    console.error(`[${platform}/callback] OAuth Error:`, err);
    res.redirect(`${frontendUrl}/dashboard/settings?error=oauth_failed`);
  }
});

export default router;
