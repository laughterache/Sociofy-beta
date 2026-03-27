// ═══════════════════════════════════════════════════════════
// Sociofy — Base API Client
// ═══════════════════════════════════════════════════════════

import type { ApiError, RateLimitInfo } from './types';
import { supabase } from '../supabase';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

// ─── Token Management ──────────────────────────────────────

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('sociofy_token', token);
  } else {
    localStorage.removeItem('sociofy_token');
  }
}

export function getAuthToken(): string | null {
  if (!authToken) {
    authToken = localStorage.getItem('sociofy_token');
  }
  return authToken;
}

// ─── Rate Limit Tracking ──────────────────────────────────

const rateLimits = new Map<string, RateLimitInfo>();

export function getRateLimitInfo(endpoint: string): RateLimitInfo | undefined {
  return rateLimits.get(endpoint);
}

// ─── Request ID Generation ─────────────────────────────────

function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ─── Core Request Function ─────────────────────────────────

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export class ApiRequestError extends Error {
  public status: number;
  public error: ApiError;
  public requestId: string;

  constructor(status: number, error: ApiError, requestId: string) {
    super(error.message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.error = error;
    this.requestId = requestId;
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }

  get isPlanLimitExceeded(): boolean {
    return this.error.error === 'plan_limit_exceeded';
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, headers = {}, signal } = options;
  const requestId = generateRequestId();

  // Prefer the live Supabase session token; fall back to stored mock token
  let token = getAuthToken();
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      token = session.access_token;
    }
  } catch { /* supabase not configured — use stored token */ }

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Request-ID': requestId,
    ...headers,
  };

  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers: requestHeaders,
    body: body ? JSON.stringify(body) : undefined,
    signal,
    credentials: 'include', // send httpOnly cookies
  });

  // Parse rate limit headers
  const limitHeader = response.headers.get('X-RateLimit-Limit');
  if (limitHeader) {
    rateLimits.set(endpoint, {
      limit: parseInt(limitHeader, 10),
      remaining: parseInt(response.headers.get('X-RateLimit-Remaining') || '0', 10),
      reset: parseInt(response.headers.get('X-RateLimit-Reset') || '0', 10),
    });
  }

  if (!response.ok) {
    let error: ApiError;
    try {
      error = await response.json();
    } catch {
      error = {
        error: 'unknown_error',
        message: `Request failed with status ${response.status}`,
        request_id: requestId,
      };
    }
    throw new ApiRequestError(response.status, error, requestId);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// ─── Convenience Methods ───────────────────────────────────

export const api = {
  get: <T>(endpoint: string, signal?: AbortSignal) =>
    apiRequest<T>(endpoint, { method: 'GET', signal }),

  post: <T>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, { method: 'POST', body }),

  put: <T>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, { method: 'PUT', body }),

  patch: <T>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, { method: 'PATCH', body }),

  delete: <T>(endpoint: string) =>
    apiRequest<T>(endpoint, { method: 'DELETE' }),
};
