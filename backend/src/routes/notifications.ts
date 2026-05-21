// ═══════════════════════════════════════════════════════════
// Notifications Route
// GET  /api/notifications              → list notifications
// GET  /api/notifications/unread-count → unread count
// PATCH /api/notifications/:id/read    → mark one as read
// PATCH /api/notifications/read-all    → mark all as read
// DELETE /api/notifications/:id        → delete notification
// ═══════════════════════════════════════════════════════════

import { Router } from 'express';
import { supabase } from '../lib/supabase';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// ─── GET /api/notifications ────────────────────────────────

router.get('/', requireAuth, async (req: AuthRequest, res) => {
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string || '50', 10)));

  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    res.json(data || []);
  } catch (err: any) {
    console.error('[notifications/list]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── GET /api/notifications/unread-count ──────────────────

router.get('/unread-count', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.userId)
      .eq('read', false);

    if (error) throw error;
    res.json({ count: count || 0 });
  } catch (err: any) {
    console.error('[notifications/unread-count]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── PATCH /api/notifications/:id/read ─────────────────────

router.patch('/:id/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', req.params.id)
      .eq('user_id', req.userId);

    if (error) throw error;
    res.json({ success: true });
  } catch (err: any) {
    console.error('[notifications/mark-read]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── PATCH /api/notifications/read-all ───────────────────

router.patch('/read-all', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', req.userId)
      .eq('read', false);

    if (error) throw error;
    res.json({ success: true, marked_read: true });
  } catch (err: any) {
    console.error('[notifications/read-all]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── DELETE /api/notifications/:id ───────────────────────

router.delete('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.userId);

    if (error) throw error;
    res.status(204).send();
  } catch (err: any) {
    console.error('[notifications/delete]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

export default router;
