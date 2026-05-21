// ═══════════════════════════════════════════════════════════
// Sociofy Backend — Plan Limits (Server-side enforcement)
// Keep this in sync with src/lib/api/types.ts on the frontend
// ═══════════════════════════════════════════════════════════

export type PlanTier = 'free' | 'plus' | 'pro';

export const PLAN_LIMITS = {
  free: {
    posts_per_month: 12,
    caption_credits_per_month: 20,
    autodm_per_month: 10_000,
    keywords_per_automation: 1,
    analytics_window_days: 7,
    branding_removable: false,
    queue_priority: 10,
    automations: 1,
  },
  plus: {
    posts_per_month: 60,
    caption_credits_per_month: 200,
    autodm_per_month: 25_000,
    keywords_per_automation: Infinity,
    analytics_window_days: 30,
    branding_removable: true,
    queue_priority: 5,
    automations: 10,
  },
  pro: {
    posts_per_month: Infinity,
    caption_credits_per_month: Infinity,
    autodm_per_month: Infinity,
    keywords_per_automation: Infinity,
    analytics_window_days: 30,
    branding_removable: true,
    queue_priority: 1,
    automations: Infinity,
  },
} as const;

/**
 * Returns the start of the current UTC month as an ISO string.
 * Used for monthly limit queries.
 */
export function startOfCurrentMonth(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}
