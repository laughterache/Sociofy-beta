// ═══════════════════════════════════════════════════════════
// CSRF Protection — Double-Submit Cookie Pattern
// Sets a short-lived CSRF token cookie on safe requests;
// validates X-CSRF-Token header on state-changing requests.
// ═══════════════════════════════════════════════════════════

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_TOKEN_LENGTH = 32;

// Routes that are exempt from CSRF checks (webhooks, OAuth, health)
const EXEMPT_PATHS = [
  /^\/api\/webhooks/,
  /^\/api\/platforms\/[^/]+\/callback/,
  /^\/health/,
  /^\/uploads/,
];

function isExempt(path: string): boolean {
  return EXEMPT_PATHS.some((re) => re.test(path));
}

function generateToken(): string {
  return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
}

/**
 * Middleware that sets the CSRF token cookie on GET/HEAD requests
 * and validates it on POST/PUT/PATCH/DELETE.
 */
export function csrfMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Skip exempt routes
  if (isExempt(req.path)) {
    next();
    return;
  }

  // Safe methods: refresh the token cookie
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const token = generateToken();
    res.cookie(CSRF_COOKIE_NAME, token, {
      httpOnly: false, // must be readable by JS for double-submit
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    });
    next();
    return;
  }

  // State-changing methods: validate header matches cookie
  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers[CSRF_HEADER_NAME] as string | undefined;

  if (!cookieToken || !headerToken) {
    res.status(403).json({
      error: 'csrf_missing',
      message: 'CSRF token missing. Ensure X-CSRF-Token header is set and cookies are enabled.',
    });
    return;
  }

  if (!crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken))) {
    res.status(403).json({
      error: 'csrf_mismatch',
      message: 'CSRF token mismatch.',
    });
    return;
  }

  next();
}

/**
 * Attach after cookie-parser. If cookie-parser is not used,
 * this middleware reads cookies manually via req.headers.cookie.
 */
export function cookieParserFallback(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.cookies && req.headers.cookie) {
    const cookies: Record<string, string> = {};
    req.headers.cookie.split(';').forEach((cookie) => {
      const [name, ...rest] = cookie.trim().split('=');
      if (name) cookies[name] = rest.join('=');
    });
    req.cookies = cookies;
  }
  next();
}
