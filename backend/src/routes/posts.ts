// ═══════════════════════════════════════════════════════════
// Posts Route
// POST /api/posts/presign   → generate R2 presigned URL
// POST /api/posts/publish   → enqueue publish job
// GET  /api/posts/:id/status → poll per-platform status
// GET  /api/posts            → list posts
// ═══════════════════════════════════════════════════════════

import { Router } from 'express';
import { Queue } from 'bullmq';
import { z } from 'zod';
import { redis } from '../lib/redis';
import { supabase } from '../lib/supabase';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { PLAN_LIMITS, startOfCurrentMonth } from '../lib/planLimits';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const router = Router();

// ─── R2 S3 Client ────────────────────────────────────────────
const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

// ─── Queue ────────────────────────────────────────────────────
export const publishQueue = new Queue('publish', { connection: redis });

// ─── Validation Schemas ───────────────────────────────────────
const presignSchema = z.object({
  filename: z.string().min(1).max(255),
  content_type: z.string().min(1),
  file_size: z.number().int().positive(),
});

const publishSchema = z.object({
  object_key: z.string().min(1),
  media_type: z.enum(['video', 'image']),
  platforms: z.array(z.enum(['instagram', 'facebook', 'youtube', 'tiktok', 'pinterest', 'linkedin'])).min(1),
  captions: z.record(z.string(), z.string()),
  scheduled_time: z.string().datetime().nullable().optional(),
  idempotency_key: z.string().optional(),
});

// ─── Presign ─────────────────────────────────────────────────
router.post('/presign', requireAuth, async (req: AuthRequest, res) => {
  const parsed = presignSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  try {
    const { filename, content_type, file_size } = parsed.data;
    const maxBytes = 500 * 1024 * 1024; // 500MB
    if (file_size > maxBytes) {
      res.status(400).json({ error: 'file_too_large', message: 'Maximum file size is 500MB' });
      return;
    }

    const objectKey = `${req.userId}/${Date.now()}_${filename}`;

    // Check if R2 is configured, otherwise fallback to local uploads via HTTP tunnel
    if (!process.env.R2_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID === 'fill_in_later') {
      const backendUrl = process.env.IG_REDIRECT_BASE
        ? process.env.IG_REDIRECT_BASE.replace('/platforms', '/posts')
        : 'http://localhost:4000/api/posts';

      const presignedUrl = `${backendUrl}/upload-local/${encodeURIComponent(objectKey)}`;
      res.json({ presigned_url: presignedUrl, object_key: objectKey });
      return;
    }

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET!,
      Key: `uploads/${objectKey}`,
      ContentType: content_type,
    });

    const presignedUrl = await getSignedUrl(r2, command, { expiresIn: 900 }); // 15 min
    res.json({ presigned_url: presignedUrl, object_key: objectKey });
  } catch (err) {
    console.error('[posts/presign]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to generate upload URL' });
  }
});

// ─── Local Upload Handler (Fallback for R2) ──────────────────
// Protected with requireAuth + path validation + size limits.
// Max upload: 500MB (matches presign limit).
const MAX_UPLOAD_BYTES = 500 * 1024 * 1024;

router.put(/^\/upload-local\/(.+)$/, requireAuth, (req: AuthRequest, res) => {
  const rawKey = decodeURIComponent((req.params as any)[0] as string);

  // ─── Size limit check ──────────────────────────────────────
  const contentLength = parseInt(req.headers['content-length'] || '0', 10);
  if (contentLength > MAX_UPLOAD_BYTES) {
    res.status(413).json({
      error: 'file_too_large',
      message: `Maximum upload size is ${MAX_UPLOAD_BYTES / (1024 * 1024)}MB.`,
    });
    return;
  }

  // Security: ensure objectKey belongs to the authenticated user
  if (!rawKey.startsWith(`${req.userId}/`)) {
    res.status(403).json({ error: 'forbidden', message: 'You may only upload to your own directory.' });
    return;
  }

  const uploadDir = path.resolve(process.cwd(), 'uploads');
  const filePath = path.resolve(uploadDir, rawKey);

  // Path traversal guard — resolved path MUST start with uploadDir
  if (!filePath.startsWith(uploadDir + path.sep)) {
    res.status(400).json({ error: 'bad_request', message: 'Invalid file path.' });
    return;
  }

  // Ensure directory exists
  fs.mkdirSync(path.dirname(filePath), { recursive: true });

  // ─── Streaming size guard ────────────────────────────────
  let bytesReceived = 0;
  const writeStream = fs.createWriteStream(filePath);

  req.on('data', (chunk: Buffer) => {
    bytesReceived += chunk.length;
    if (bytesReceived > MAX_UPLOAD_BYTES) {
      console.warn(`[posts/upload-local] Upload exceeded ${MAX_UPLOAD_BYTES} bytes. Aborting.`);
      req.destroy();
      writeStream.destroy();
      if (!res.headersSent) {
        res.status(413).json({ error: 'file_too_large', message: 'Upload exceeded maximum size.' });
      }
    }
  });

  req.pipe(writeStream);

  writeStream.on('finish', () => {
    res.status(200).send('OK');
  });

  writeStream.on('error', (err) => {
    console.error('[posts/upload-local] Write error:', err);
    res.status(500).send('Upload Failed');
  });

  req.on('error', (err) => {
    console.error('[posts/upload-local] Request error:', err);
    writeStream.destroy();
  });
});

// ─── Publish ─────────────────────────────────────────────────
router.post('/publish', requireAuth, async (req: AuthRequest, res) => {
  const parsed = publishSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'bad_request', message: parsed.error.issues[0].message });
    return;
  }

  try {
    const { object_key, media_type, platforms, captions, scheduled_time, idempotency_key } = parsed.data;

    // ─── Idempotency Check ───────────────────────────────────
    // Prevent duplicate publishes if the client retries
    const iKey = idempotency_key || `${req.userId}:${object_key}`;
    const idempotencyRedisKey = `idempotent:publish:${iKey}`;
    const existingPostId = await redis.get(idempotencyRedisKey);
    if (existingPostId) {
      res.json({ post_id: existingPostId, status: 'queued', duplicate: true });
      return;
    }

    // ─── Plan Limit Check ────────────────────────────────────
    const { data: userRecord } = await supabase
      .from('users')
      .select('plan_tier')
      .eq('id', req.userId)
      .maybeSingle();

    const planTier = (userRecord?.plan_tier || 'free') as keyof typeof PLAN_LIMITS;
    const limit = PLAN_LIMITS[planTier].posts_per_month;

    if (limit !== Infinity) {
      const { count } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', req.userId)
        .gte('created_at', startOfCurrentMonth());

      if ((count ?? 0) >= limit) {
        res.status(429).json({
          error: 'plan_limit_exceeded',
          message: `You have reached your ${limit} posts/month limit on the ${planTier} plan. Upgrade to publish more.`,
          limit_type: 'posts_per_month',
          current_count: count,
          limit,
          upgrade_url: '/settings',
        });
        return;
      }
    }

    // ─── Determine Media URL ─────────────────────────────────
    let mediaUrl = '';
    if (!process.env.R2_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID === 'fill_in_later') {
      const publicBase = process.env.IG_REDIRECT_BASE
        ? process.env.IG_REDIRECT_BASE.replace('/api/platforms', '')
        : 'http://localhost:4000';
      mediaUrl = `${publicBase}/uploads/${object_key}`;
    } else {
      mediaUrl = `${process.env.R2_PUBLIC_URL}/uploads/${object_key}`;
    }

    const { data: post, error: postError } = await supabase
      .from('posts')
      .insert({
        user_id: req.userId,
        media_url: mediaUrl,
        media_type,
        scheduled_time: scheduled_time || null,
        status: scheduled_time ? 'scheduled' : 'draft',
      })
      .select()
      .single();

    if (postError) throw postError;

    // ─── Per-platform rows ───────────────────────────────────
    const platformRows = platforms.map((platform: string) => ({
      post_id: post.id,
      platform,
      generated_caption: captions[platform] || '',
      status: 'pending',
    }));

    const { error: ppError } = await supabase.from('post_platforms').insert(platformRows);
    if (ppError) throw ppError;

    // ─── Enqueue Publish Job ─────────────────────────────────
    const delay = scheduled_time
      ? Math.max(0, new Date(scheduled_time).getTime() - Date.now())
      : 0;

    await publishQueue.add(
      'publish',
      { postId: post.id, platforms, userId: req.userId },
      {
        delay,
        attempts: 5,
        backoff: { type: 'exponential', delay: 5000 },
      }
    );

    // Store idempotency key for 24 hours
    await redis.set(idempotencyRedisKey, post.id, 'EX', 86400);

    res.json({ post_id: post.id, status: 'queued' });
  } catch (err) {
    console.error('[posts/publish]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to publish post' });
  }
});

// ─── Poll Status ─────────────────────────────────────────────
router.get('/:postId/status', requireAuth, async (req: AuthRequest, res) => {
  try {
    // Verify post belongs to authenticated user
    const { data: post, error: postError } = await supabase
      .from('posts')
      .select('id')
      .eq('id', req.params.postId)
      .eq('user_id', req.userId)
      .maybeSingle();

    if (postError) throw postError;
    if (!post) {
      res.status(404).json({ error: 'not_found', message: 'Post not found' });
      return;
    }

    const { data, error } = await supabase
      .from('post_platforms')
      .select('platform, status, error_message, posted_at')
      .eq('post_id', req.params.postId);

    if (error) throw error;

    const platforms = data.reduce((acc: Record<string, object>, row) => {
      acc[row.platform] = { status: row.status, error_message: row.error_message, posted_at: row.posted_at };
      return acc;
    }, {});

    res.json({ post_id: req.params.postId, platforms });
  } catch (err) {
    console.error('[posts/status]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to get post status' });
  }
});

// ─── List Posts ──────────────────────────────────────────────
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string || '20', 10)));
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabase
      .from('posts')
      .select('*, post_platforms(*)', { count: 'exact' })
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    res.json({ data, total: count, page, limit });
  } catch (err) {
    console.error('[posts/list]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to fetch posts' });
  }
});

// ─── GET /api/posts/monthly-count ───────────────────────────
router.get('/monthly-count', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('plan_tier')
      .eq('id', req.userId)
      .maybeSingle();

    const tier = (user?.plan_tier || 'free') as keyof typeof PLAN_LIMITS;
    const limit = PLAN_LIMITS[tier].posts_per_month;

    const { count, error } = await supabase
      .from('posts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.userId)
      .gte('created_at', startOfCurrentMonth());

    if (error) throw error;

    const currentCount = count ?? 0;
    res.json({
      count: currentCount,
      limit: limit === Infinity ? null : limit,
      remaining: limit === Infinity ? null : Math.max(0, limit - currentCount),
    });
  } catch (err: any) {
    console.error('[posts/monthly-count]', err);
    res.status(500).json({ error: 'internal_server_error', message: err.message });
  }
});

export default router;
