// ═══════════════════════════════════════════════════════════
// Bio Route — Link in Bio System
// GET  /api/bio                    → current user's bio page
// GET  /api/bio/check-username     → check availability
// POST /api/bio/claim              → claim username
// GET  /api/bio/:username          → public bio page (unauthenticated)
// GET  /api/bio/links              → list links
// POST /api/bio/links              → add link
// PATCH /api/bio/links/:id         → update link
// DELETE /api/bio/links/:id        → delete link
// PATCH /api/bio/links/reorder     → reorder links
// PATCH /api/bio/theme             → update theme
// ═══════════════════════════════════════════════════════════

import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// ─── Validation ────────────────────────────────────────────

const claimSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores'),
});

const linkSchema = z.object({
  title: z.string().min(1).max(100),
  url: z.string().url(),
  position: z.number().int().min(0).optional(),
});

const updateLinkSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  url: z.string().url().optional(),
  active: z.boolean().optional(),
  position: z.number().int().min(0).optional(),
});

const reorderSchema = z.object({
  link_ids: z.array(z.string().uuid()),
});

const themeSchema = z.object({
  theme_id: z.enum(['minimal', 'bold', 'glass', 'gradient', 'neon']).optional(),
  button_style: z.enum(['rounded', 'pill', 'square', 'shadow']).optional(),
  font_family: z.enum(['inter', 'serif', 'mono', 'handwritten']).optional(),
  custom_bg: z.string().nullable().optional(),
  custom_color: z.string().nullable().optional(),
});

// Reserved usernames
const RESERVED = new Set([
  'admin', 'api', 'www', 'app', 'dashboard', 'login', 'signup', 'settings',
  'sociofy', 'support', 'help', 'blog', 'terms', 'privacy', 'about',
  'contact', 'careers', 'press', 'status', 'demo', 'test', 'null',
]);

// ─── Helpers ───────────────────────────────────────────────

async function getBioPage(userId: string) {
  const { data, error } = await supabase
    .from('bio_pages')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ─── GET /api/bio (current user) ──────────────────────────

router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = await getBioPage(req.userId!);
    if (!page) {
      res.status(404).json({ error: 'not_found', message: 'No bio page claimed yet' });
      return;
    }
    res.json(page);
  } catch (err: any) {
    console.error('[bio/get]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── GET /api/bio/check-username ─────────────────────────

router.get('/check-username', async (req, res) => {
  const username = String(req.query.username || '').toLowerCase().trim();

  if (!username) {
    res.status(400).json({ available: false, message: 'Username is required' });
    return;
  }
  if (username.length < 3) {
    res.status(400).json({ available: false, message: 'Username must be at least 3 characters' });
    return;
  }
  if (username.length > 30) {
    res.status(400).json({ available: false, message: 'Username must be 30 characters or fewer' });
    return;
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    res.status(400).json({ available: false, message: 'Only letters, numbers, and underscores allowed' });
    return;
  }
  if (RESERVED.has(username)) {
    res.status(400).json({ available: false, message: 'This username is reserved' });
    return;
  }

  try {
    const { data, error } = await supabase
      .from('bio_pages')
      .select('username')
      .eq('username', username)
      .maybeSingle();

    if (error) throw error;

    if (data) {
      res.json({ available: false, message: 'Already taken. Try another.' });
      return;
    }

    res.json({ available: true, message: 'Available! This username is yours.' });
  } catch (err: any) {
    console.error('[bio/check-username]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── POST /api/bio/claim ──────────────────────────────────

router.post('/claim', requireAuth, async (req: AuthRequest, res) => {
  const parsed = claimSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  const { username } = parsed.data;
  const lower = username.toLowerCase();

  if (RESERVED.has(lower)) {
    res.status(400).json({ error: 'bad_request', message: 'This username is reserved' });
    return;
  }

  try {
    // Check if user already has a bio page
    const existing = await getBioPage(req.userId!);
    if (existing) {
      res.status(409).json({ error: 'already_claimed', message: 'You already have a username', username: existing.username });
      return;
    }

    // Atomically insert — unique constraint on username will catch races
    const { data, error } = await supabase
      .from('bio_pages')
      .insert({
        user_id: req.userId,
        username: lower,
        links: [],
        branding_enabled: true,
        theme_id: 'minimal',
        button_style: 'rounded',
        font_family: 'inter',
      })
      .select()
      .single();

    if (error) {
      if (error.message?.includes('unique constraint') || error.code === '23505') {
        res.status(409).json({ error: 'username_taken', message: 'This username was just taken. Try another.' });
        return;
      }
      throw error;
    }

    res.json({
      username: lower,
      url: `${process.env.FRONTEND_URL?.replace(/\/$/, '') || 'https://sociofy.bio'}/u/${lower}`,
    });
  } catch (err: any) {
    console.error('[bio/claim]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── GET /api/bio/:username (public, unauthenticated) ─────

router.get('/:username', async (req, res) => {
  const username = String(req.params.username).toLowerCase().trim();

  try {
    const { data, error } = await supabase
      .from('bio_pages')
      .select('username, links, theme_id, button_style, font_family, custom_bg, custom_color, branding_enabled, created_at')
      .eq('username', username)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      res.status(404).json({ error: 'not_found', message: 'Bio page not found' });
      return;
    }

    res.json(data);
  } catch (err: any) {
    console.error('[bio/public]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── GET /api/bio/links ──────────────────────────────────

router.get('/links', requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = await getBioPage(req.userId!);
    if (!page) {
      res.status(404).json({ error: 'not_found', message: 'No bio page claimed yet' });
      return;
    }
    res.json(page.links || []);
  } catch (err: any) {
    console.error('[bio/links/get]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── POST /api/bio/links ──────────────────────────────────

router.post('/links', requireAuth, async (req: AuthRequest, res) => {
  const parsed = linkSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  try {
    const page = await getBioPage(req.userId!);
    if (!page) {
      res.status(404).json({ error: 'not_found', message: 'No bio page claimed yet' });
      return;
    }

    const links = (page.links || []) as any[];
    const newLink = {
      id: crypto.randomUUID(),
      title: parsed.data.title,
      url: parsed.data.url,
      position: parsed.data.position ?? links.length,
      active: true,
    };

    links.push(newLink);
    links.sort((a, b) => a.position - b.position);

    const { error } = await supabase
      .from('bio_pages')
      .update({ links })
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json({ link_id: newLink.id, links });
  } catch (err: any) {
    console.error('[bio/links/create]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── PATCH /api/bio/links/:id ────────────────────────────

router.patch('/links/:id', requireAuth, async (req: AuthRequest, res) => {
  const parsed = updateLinkSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  try {
    const page = await getBioPage(req.userId!);
    if (!page) {
      res.status(404).json({ error: 'not_found', message: 'No bio page claimed yet' });
      return;
    }

    const links = (page.links || []) as any[];
    const idx = links.findIndex((l: any) => l.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'not_found', message: 'Link not found' });
      return;
    }

    if (parsed.data.title !== undefined) links[idx].title = parsed.data.title;
    if (parsed.data.url !== undefined) links[idx].url = parsed.data.url;
    if (parsed.data.active !== undefined) links[idx].active = parsed.data.active;
    if (parsed.data.position !== undefined) links[idx].position = parsed.data.position;

    links.sort((a, b) => a.position - b.position);

    const { error } = await supabase
      .from('bio_pages')
      .update({ links })
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json(links[idx]);
  } catch (err: any) {
    console.error('[bio/links/update]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── DELETE /api/bio/links/:id ───────────────────────────

router.delete('/links/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = await getBioPage(req.userId!);
    if (!page) {
      res.status(404).json({ error: 'not_found', message: 'No bio page claimed yet' });
      return;
    }

    const links = (page.links || []) as any[];
    const filtered = links.filter((l: any) => l.id !== req.params.id);

    if (filtered.length === links.length) {
      res.status(404).json({ error: 'not_found', message: 'Link not found' });
      return;
    }

    const { error } = await supabase
      .from('bio_pages')
      .update({ links: filtered })
      .eq('user_id', req.userId);

    if (error) throw error;

    res.status(204).send();
  } catch (err: any) {
    console.error('[bio/links/delete]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── PATCH /api/bio/links/reorder ────────────────────────

router.patch('/links/reorder', requireAuth, async (req: AuthRequest, res) => {
  const parsed = reorderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  try {
    const page = await getBioPage(req.userId!);
    if (!page) {
      res.status(404).json({ error: 'not_found', message: 'No bio page claimed yet' });
      return;
    }

    const links = (page.links || []) as any[];
    const linkMap = new Map(links.map(l => [l.id, l]));

    const reordered = parsed.data.link_ids
      .map((id, i) => {
        const link = linkMap.get(id);
        if (!link) return null;
        return { ...link, position: i };
      })
      .filter(Boolean);

    const { error } = await supabase
      .from('bio_pages')
      .update({ links: reordered })
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json(reordered);
  } catch (err: any) {
    console.error('[bio/links/reorder]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── PATCH /api/bio/theme ────────────────────────────────

router.patch('/theme', requireAuth, async (req: AuthRequest, res) => {
  const parsed = themeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  try {
    const page = await getBioPage(req.userId!);
    if (!page) {
      res.status(404).json({ error: 'not_found', message: 'No bio page claimed yet' });
      return;
    }

    const updates: Record<string, any> = {};
    if (parsed.data.theme_id !== undefined) updates.theme_id = parsed.data.theme_id;
    if (parsed.data.button_style !== undefined) updates.button_style = parsed.data.button_style;
    if (parsed.data.font_family !== undefined) updates.font_family = parsed.data.font_family;
    if (parsed.data.custom_bg !== undefined) updates.custom_bg = parsed.data.custom_bg;
    if (parsed.data.custom_color !== undefined) updates.custom_color = parsed.data.custom_color;

    const { data, error } = await supabase
      .from('bio_pages')
      .update(updates)
      .eq('user_id', req.userId)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err: any) {
    console.error('[bio/theme]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

export default router;
