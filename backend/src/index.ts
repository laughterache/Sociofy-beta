// ═══════════════════════════════════════════════════════════
// Sociofy Backend — Express Server Entry Point
// ═══════════════════════════════════════════════════════════

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { redis } from './lib/redis';

// ─── Startup Environment Validation ────────────────────────

const REQUIRED_ENV_VARS = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'REDIS_URL',
  'ENCRYPTION_KEY',
  'STATE_SECRET',
];

function validateEnv(): void {
  const missing: string[] = [];
  for (const key of REQUIRED_ENV_VARS) {
    if (!process.env[key] || process.env[key]!.trim().length === 0) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    console.error('[startup] ❌ Missing required environment variables:');
    for (const key of missing) {
      console.error(`  - ${key}`);
    }
    console.error('[startup] Generate secrets with:');
    console.error('  node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
    process.exit(1);
  }

  // Warn if ENCRYPTION_KEY or STATE_SECRET are too short
  if ((process.env.ENCRYPTION_KEY!.length) < 32) {
    console.warn('[startup] ⚠️  ENCRYPTION_KEY is shorter than 32 chars. Consider a stronger key.');
  }
  if ((process.env.STATE_SECRET!.length) < 32) {
    console.warn('[startup] ⚠️  STATE_SECRET is shorter than 32 chars. Consider a stronger key.');
  }

  console.log('[startup] ✅ Environment validation passed');
}

validateEnv();

import captionsRouter from './routes/captions';
import postsRouter from './routes/posts';
import webhooksRouter from './routes/webhooks';
import billingRouter from './routes/billing';
import platformsRouter from './routes/platforms';
import bioRouter from './routes/bio';
import notificationsRouter from './routes/notifications';
import analyticsRouter from './routes/analytics';
import automationsRouter from './routes/automations';
import { csrfMiddleware, cookieParserFallback } from './middleware/csrf';

// ─── BullMQ Workers ─────────────────────────────────────────
// Importing these files starts the workers automatically
import './workers/captionsWorker';
import './workers/publishWorker';

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Allowed Origins ─────────────────────────────────────────
const ALLOWED_ORIGINS = [
  process.env.FRONTEND_URL,
  'https://sociofy.bio',
  'https://www.sociofy.bio',
  'http://localhost:5173',
  'http://localhost:4173',
].filter(Boolean) as string[];

// ─── Middleware ─────────────────────────────────────────────

// Raw body needed for Stripe webhook signature verification
app.use('/api/webhooks/stripe', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '1mb' }));

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, curl)
    if (!origin) return callback(null, true);
    if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS: origin '${origin}' not allowed`));
  },
  credentials: true,
}));

// CSRF protection (double-submit cookie)
app.use(cookieParserFallback);
app.use(csrfMiddleware);

// ─── Rate Limiting ────────────────────────────────────────────

// General API limiter — 120 requests per minute per IP
const generalLimiter = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'rate_limited', message: 'Too many requests. Please slow down.' },
});

// Strict limiter for expensive AI and publish routes
const strictLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'rate_limited', message: 'Too many requests for this action.' },
});

app.use('/api/', generalLimiter);
app.use('/api/captions/generate', strictLimiter);
app.use('/api/posts/publish', strictLimiter);

// Serve local uploads publicly (required when Cloudflare R2 is not configured)
// In production, all media should be served from R2 directly — disable this
if (process.env.NODE_ENV !== 'production') {
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
} else {
  app.use('/uploads', (_req, res) => {
    res.status(403).json({ error: 'forbidden', message: 'Direct file access not allowed in production.' });
  });
}

// ─── Routes ─────────────────────────────────────────────────

app.use('/api/captions', captionsRouter);
app.use('/api/posts', postsRouter);
app.use('/api/webhooks', webhooksRouter);
app.use('/api/billing', billingRouter);
app.use('/api/platforms', platformsRouter);
app.use('/api/bio', bioRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/automations', automationsRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Global Error Handler ────────────────────────────────────

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[server error]', err.message);
  res.status(500).json({ error: 'internal_server_error', message: err.message });
});

// ─── Startup Health Check + Server Boot ─────────────────────

async function boot() {
  try {
    // Verify Redis is reachable before accepting traffic
    await redis.ping();
    console.log('✅  Redis health check passed');
  } catch (err) {
    console.error('❌  Redis is unreachable. Server will not start:', err);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`✅  Sociofy backend running on http://localhost:${PORT}`);
  });
}

boot();

export default app;
