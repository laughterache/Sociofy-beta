// ═══════════════════════════════════════════════════════════
// Posts Route
// POST /api/posts/presign   → generate R2 presigned URL
// POST /api/posts/publish   → enqueue publish job
// GET  /api/posts/:id/status → poll per-platform status
// GET  /api/posts            → list posts
// ═══════════════════════════════════════════════════════════

import { Router } from 'express';
import { Queue } from 'bullmq';
import { redis } from '../lib/redis';
import { supabase } from '../lib/supabase';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs';
import path from 'path';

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

// ─── Presign ─────────────────────────────────────────────────
router.post('/presign', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { filename, content_type, file_size } = req.body;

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
router.put(/^\/upload-local\/(.+)$/, (req, res) => {
  const objectKey = decodeURIComponent((req.params as any)[0]);
  const uploadDir = path.join(process.cwd(), 'uploads');
  const filePath = path.join(uploadDir, objectKey);
  
  // Ensure directory exists
  fs.mkdirSync(path.dirname(filePath), { recursive: true });

  const writeStream = fs.createWriteStream(filePath);
  req.pipe(writeStream);

  req.on('end', () => {
    res.status(200).send('OK');
  });
  
  req.on('error', (err) => {
    console.error('[posts/upload-local] Write error:', err);
    res.status(500).send('Upload Failed');
  });
});

// ─── Publish ─────────────────────────────────────────────────
router.post('/publish', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { object_key, media_type, platforms, captions, scheduled_time } = req.body;

    // Determine media URL based on R2 config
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

    // Create per-platform rows
    const platformRows = platforms.map((platform: string) => ({
      post_id: post.id,
      platform,
      generated_caption: captions[platform] || '',
      status: 'pending',
    }));

    const { error: ppError } = await supabase.from('post_platforms').insert(platformRows);
    if (ppError) throw ppError;

    // Enqueue publish job
    const delay = scheduled_time
      ? Math.max(0, new Date(scheduled_time).getTime() - Date.now())
      : 0;

    await publishQueue.add('publish', { postId: post.id, platforms, userId: req.userId }, { delay });

    res.json({ post_id: post.id, status: 'queued' });
  } catch (err) {
    console.error('[posts/publish]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to publish post' });
  }
});

// ─── Poll Status ─────────────────────────────────────────────
router.get('/:postId/status', requireAuth, async (req: AuthRequest, res) => {
  try {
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
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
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

export default router;
