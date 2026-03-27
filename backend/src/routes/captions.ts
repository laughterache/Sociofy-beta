// ═══════════════════════════════════════════════════════════
// AI Captions Route
// POST /api/captions/generate → queues generation job
// GET  /api/captions/:requestId/status → poll result
// ═══════════════════════════════════════════════════════════

import { Router } from 'express';
import { Queue, Job } from 'bullmq';
import { redis } from '../lib/redis';
import { requireAuth, AuthRequest } from '../middleware/auth';
import OpenAI from 'openai';

const router = Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Queue ───────────────────────────────────────────────────
export const captionsQueue = new Queue('captions', { connection: redis });

// ─── Generate (enqueue) ──────────────────────────────────────
router.post('/generate', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { content_description, tone, platforms } = req.body as {
      content_description: string;
      tone: string;
      platforms: string[];
    };

    if (!content_description || !platforms?.length) {
      res.status(400).json({ error: 'bad_request', message: 'content_description and platforms are required' });
      return;
    }

    // Enqueue the job. BullMQ auto-generates a unique job ID.
    const job = await captionsQueue.add('generate', { 
      content_description, tone, platforms, userId: req.userId 
    });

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

export { openai };
export default router;
