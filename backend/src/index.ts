// ═══════════════════════════════════════════════════════════
// Sociofy Backend — Express Server Entry Point
// ═══════════════════════════════════════════════════════════

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';

import captionsRouter from './routes/captions';
import postsRouter from './routes/posts';
import webhooksRouter from './routes/webhooks';
import billingRouter from './routes/billing';
import platformsRouter from './routes/platforms';

// ─── BullMQ Workers ─────────────────────────────────────────
// Importing these files starts the workers automatically
import './workers/captionsWorker';
import './workers/publishWorker';

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Middleware ─────────────────────────────────────────────

// Raw body needed for Stripe webhook signature verification
app.use('/api/webhooks/stripe', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Serve local uploads publicly (required when Cloudflare R2 is not configured)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ─── Routes ─────────────────────────────────────────────────

app.use('/api/captions', captionsRouter);
app.use('/api/posts', postsRouter);
app.use('/api/webhooks', webhooksRouter);
app.use('/api/billing', billingRouter);
app.use('/api/platforms', platformsRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Global Error Handler ────────────────────────────────────

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[server error]', err);
  res.status(500).json({ error: 'internal_server_error', message: err.message });
});

// ─── Start ──────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`✅  Sociofy backend running on http://localhost:${PORT}`);
});

export default app;
