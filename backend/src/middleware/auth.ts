// ─── Auth Middleware ──────────────────────────────────────
// Verifies the Supabase JWT from the Authorization header.

import { Request, Response, NextFunction } from 'express';
import { supabase } from '../lib/supabase';

export interface AuthRequest extends Request {
  userId?: string;
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    res.status(401).json({ error: 'unauthorized', message: 'Missing token' });
    return;
  }

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) {
    console.error('[requireAuth] Token error:', error?.message || 'No user', 'Token prefix:', token.substring(0, 10));
    res.status(401).json({ error: 'unauthorized', message: 'Invalid or expired token' });
    return;
  }

  req.userId = user.id;
  next();
}
