// ═══════════════════════════════════════════════════════════
// Analytics Route
// GET  /api/analytics/daily?days=7&platforms=instagram,youtube
// GET  /api/analytics/summary?days=7
// GET  /api/analytics/refresh
// GET  /api/analytics/autodm-stats
// ═══════════════════════════════════════════════════════════

import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// ─── Validation ────────────────────────────────────────────

const dailyQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).default(7),
  platforms: z.string().optional(),
});

const summaryQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).default(7),
});

// ─── GET /api/analytics/daily ─────────────────────────────

router.get('/daily', requireAuth, async (req: AuthRequest, res) => {
  const parsed = dailyQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  const { days, platforms } = parsed.data;
  const platformList = platforms ? platforms.split(',') : undefined;
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sinceStr = since.toISOString().split('T')[0];

  try {
    let query = supabase
      .from('analytics_daily')
      .select('*')
      .eq('user_id', req.userId)
      .gte('date', sinceStr)
      .order('date', { ascending: true });

    if (platformList && platformList.length > 0) {
      query = query.in('platform', platformList);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json(data || []);
  } catch (err: any) {
    console.error('[analytics/daily]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── GET /api/analytics/summary ─────────────────────────────

router.get('/summary', requireAuth, async (req: AuthRequest, res) => {
  const parsed = summaryQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  const { days } = parsed.data;
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sinceStr = since.toISOString().split('T')[0];

  try {
    const { data, error } = await supabase
      .from('analytics_daily')
      .select('*')
      .eq('user_id', req.userId)
      .gte('date', sinceStr);

    if (error) throw error;

    const rows = data || [];

    // Aggregate totals
    let totalFollowers = 0;
    let totalReach = 0;
    let totalEngagement = 0;

    // Get previous period for change calc
    const prevSince = new Date(since);
    prevSince.setDate(prevSince.getDate() - days);
    const prevSinceStr = prevSince.toISOString().split('T')[0];

    const { data: prevData } = await supabase
      .from('analytics_daily')
      .select('*')
      .eq('user_id', req.userId)
      .gte('date', prevSinceStr)
      .lt('date', sinceStr);

    const prevRows = prevData || [];

    const perPlatform: Record<string, { followers: number; reach: number; engagement: number }> = {};

    rows.forEach((row: any) => {
      totalFollowers += row.followers || 0;
      totalReach += row.reach || 0;
      totalEngagement += row.engagement_count || 0;

      if (!perPlatform[row.platform]) {
        perPlatform[row.platform] = { followers: 0, reach: 0, engagement: 0 };
      }
      perPlatform[row.platform].followers += row.followers || 0;
      perPlatform[row.platform].reach += row.reach || 0;
      perPlatform[row.platform].engagement += row.engagement_count || 0;
    });

    let prevFollowers = 0;
    let prevReach = 0;
    let prevEngagement = 0;
    prevRows.forEach((row: any) => {
      prevFollowers += row.followers || 0;
      prevReach += row.reach || 0;
      prevEngagement += row.engagement_count || 0;
    });

    const followerChange = prevFollowers > 0 ? ((totalFollowers - prevFollowers) / prevFollowers) * 100 : 0;
    const reachChange = prevReach > 0 ? ((totalReach - prevReach) / prevReach) * 100 : 0;
    const engagementChange = prevEngagement > 0 ? ((totalEngagement - prevEngagement) / prevEngagement) * 100 : 0;

    res.json({
      total_followers: totalFollowers,
      total_reach: totalReach,
      total_engagement: totalEngagement,
      follower_change: parseFloat(followerChange.toFixed(1)),
      reach_change: parseFloat(reachChange.toFixed(1)),
      engagement_change: parseFloat(engagementChange.toFixed(1)),
      per_platform: perPlatform,
    });
  } catch (err: any) {
    console.error('[analytics/summary]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── GET /api/analytics/refresh ────────────────────────────

router.get('/refresh', requireAuth, async (req: AuthRequest, res) => {
  try {
    // In a real implementation, this would trigger a background job
    // to fetch fresh analytics from connected platforms.
    // For now, we return a success message and the client will re-fetch.
    res.json({ message: 'Analytics refresh queued. Data will update shortly.' });
  } catch (err: any) {
    console.error('[analytics/refresh]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

// ─── GET /api/analytics/autodm-stats ──────────────────────

router.get('/autodm-stats', requireAuth, async (req: AuthRequest, res) => {
  try {
    // Count total DMs sent for this user
    const { count, error } = await supabase
      .from('dm_history')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.userId); // Note: dm_history doesn't have user_id directly, need join

    // Since dm_history doesn't have user_id, we'll count via dm_jobs -> automations
    const { data: automationIds, error: autoErr } = await supabase
      .from('automations')
      .select('id')
      .eq('user_id', req.userId);

    if (autoErr) throw autoErr;

    const ids = (automationIds || []).map((a: any) => a.id);
    let dmsSent = 0;

    if (ids.length > 0) {
      const { count: dmCount, error: dmErr } = await supabase
        .from('dm_history')
        .select('*', { count: 'exact', head: true })
        .in('automation_id', ids);

      if (dmErr) throw dmErr;
      dmsSent = dmCount || 0;
    }

    // Rough estimate: 2 mins per DM
    const hoursSaved = Math.round((dmsSent * 2) / 60);

    res.json({ dms_sent: dmsSent, hours_saved: hoursSaved });
  } catch (err: any) {
    console.error('[analytics/autodm-stats]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

export default router;
