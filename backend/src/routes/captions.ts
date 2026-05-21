// ═══════════════════════════════════════════════════════════
// AI Captions Route
// POST /api/captions/generate → queues generation job
// GET  /api/captions/:requestId/status → poll result
// ═══════════════════════════════════════════════════════════

import { Router } from 'express';
import { Queue } from 'bullmq';
import { z } from 'zod';
import { redis } from '../lib/redis';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { supabase } from '../lib/supabase';
import { PLAN_LIMITS, startOfCurrentMonth } from '../lib/planLimits';
import OpenAI from 'openai';

const router = Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Queue ───────────────────────────────────────────────────
export const captionsQueue = new Queue('captions', { connection: redis });

// ─── Validation Schema ───────────────────────────────────────
const generateSchema = z.object({
  content_description: z.string().min(5, 'Description must be at least 5 characters').max(2000),
  tone: z.enum(['punchy', 'balanced', 'storytelling']),
  platforms: z.array(
    z.enum(['instagram', 'facebook', 'youtube', 'tiktok', 'pinterest', 'linkedin'])
  ).min(1, 'At least one platform is required').max(6),
});

// ─── Generate (enqueue) ──────────────────────────────────────
router.post('/generate', requireAuth, async (req: AuthRequest, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  try {
    const { content_description, tone, platforms } = parsed.data;

    // ─── Plan Limit Check ────────────────────────────────────
    const { data: userRecord } = await supabase
      .from('users')
      .select('plan_tier')
      .eq('id', req.userId)
      .maybeSingle();

    const planTier = (userRecord?.plan_tier || 'free') as keyof typeof PLAN_LIMITS;
    const limit = PLAN_LIMITS[planTier].caption_credits_per_month;

    if (limit !== Infinity) {
      const { count } = await supabase
        .from('caption_usages')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', req.userId)
        .gte('created_at', startOfCurrentMonth());

      if ((count ?? 0) >= limit) {
        res.status(429).json({
          error: 'plan_limit_exceeded',
          message: `You've used all ${limit} AI caption credits this month on the ${planTier} plan.`,
          limit_type: 'caption_credits_per_month',
          current_count: count,
          limit,
          upgrade_url: '/settings',
        });
        return;
      }
    }

    // Enqueue the job. BullMQ auto-generates a unique job ID.
    const job = await captionsQueue.add(
      'generate',
      { content_description, tone, platforms, userId: req.userId },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
      }
    );

    res.json({ request_id: job.id, status: 'generating' });
  } catch (err) {
    console.error('[captions/generate]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to start caption generation' });
  }
});

// ─── Poll Status ─────────────────────────────────────────────
router.get('/:requestId/status', requireAuth, async (req, res) => {
  try {
    const jobId = String(req.params.requestId);
    const job = await captionsQueue.getJob(jobId);

    if (!job) {
      res.status(404).json({ error: 'not_found', message: 'Caption request not found' });
      return;
    }

    const state = await job.getState();

    if (state === 'completed') {
      res.json({ request_id: jobId, status: 'complete', captions: job.returnvalue });
    } else if (state === 'failed') {
      res.json({ request_id: jobId, status: 'error', message: job.failedReason });
    } else {
      res.json({ request_id: jobId, status: 'generating' });
    }
  } catch (err) {
    console.error('[captions/status]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to check status' });
  }
});

// ─── GET /api/captions/credits ──────────────────────────────
router.get('/credits', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('plan_tier')
      .eq('id', req.userId)
      .maybeSingle();

    const tier = (user?.plan_tier || 'free') as keyof typeof PLAN_LIMITS;
    const limit = PLAN_LIMITS[tier].caption_credits_per_month;

    const { count, error } = await supabase
      .from('caption_usages')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.userId)
      .gte('created_at', startOfCurrentMonth());

    if (error) throw error;

    const used = count ?? 0;
    res.json({
      used,
      limit: limit === Infinity ? null : limit,
      remaining: limit === Infinity ? null : Math.max(0, limit - used),
    });
  } catch (err: any) {
    console.error('[captions/credits]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

export { openai };
export default router;
