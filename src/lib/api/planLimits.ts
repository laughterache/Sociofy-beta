// ═══════════════════════════════════════════════════════════
// Sociofy — Plan Limits Utility
// Backend Flow §12.5 + §13: Plan Enforcement
// ═══════════════════════════════════════════════════════════

import { PLAN_LIMITS, type PlanTier } from './types';

// ─── Limit Types ───────────────────────────────────────────

export type LimitType =
  | 'posts_per_month'
  | 'caption_credits_per_month'
  | 'autodm_per_month'
  | 'keywords_per_automation';

export interface LimitCheckResult {
  allowed: boolean;
  current: number;
  limit: number;
  remaining: number;
  resets_at: string | null;
  upgrade_url: string | null;
}

// ─── Check Limit ───────────────────────────────────────────

export function checkLimit(
  type: LimitType,
  currentCount: number,
  planTier: PlanTier
): LimitCheckResult {
  const limit = PLAN_LIMITS[planTier][type];
  const allowed = currentCount < limit;
  const remaining = Math.max(0, limit - currentCount);

  // Calculate next month reset
  const now = new Date();
  const resetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  return {
    allowed,
    current: currentCount,
    limit: limit === Infinity ? -1 : limit, // -1 means unlimited
    remaining: limit === Infinity ? -1 : remaining,
    resets_at: limit === Infinity ? null : resetDate.toISOString(),
    upgrade_url: allowed ? null : '/settings',
  };
}

// ─── Feature Access ────────────────────────────────────────

export function canRemoveBranding(planTier: PlanTier): boolean {
  return PLAN_LIMITS[planTier].branding_removable;
}

export function getAnalyticsWindowDays(planTier: PlanTier): number {
  return PLAN_LIMITS[planTier].analytics_window_days;
}

export function getQueuePriority(planTier: PlanTier): number {
  return PLAN_LIMITS[planTier].queue_priority;
}

// ─── Formatted Limit Display ───────────────────────────────

export function formatLimit(limit: number): string {
  if (limit === -1 || limit === Infinity) return 'Unlimited';
  if (limit >= 1_000_000) return `${(limit / 1_000_000).toFixed(1)}M`;
  if (limit >= 1_000) return `${(limit / 1_000).toFixed(0)}K`;
  return String(limit);
}

export function formatRemaining(result: LimitCheckResult): string {
  if (result.remaining === -1) return 'Unlimited';
  if (result.remaining === 0) return 'Limit reached';
  return `${result.remaining} remaining`;
}

// ─── Upgrade Prompt Data ───────────────────────────────────

export interface UpgradePrompt {
  title: string;
  message: string;
  limitType: LimitType;
  currentPlan: PlanTier;
  suggestedPlan: PlanTier;
  upgradeUrl: string;
}

export function getUpgradePrompt(
  limitType: LimitType,
  currentCount: number,
  planTier: PlanTier
): UpgradePrompt | null {
  const result = checkLimit(limitType, currentCount, planTier);
  if (result.allowed) return null;

  const labels: Record<LimitType, string> = {
    posts_per_month: 'posts',
    caption_credits_per_month: 'AI caption credits',
    autodm_per_month: 'AutoDMs',
    keywords_per_automation: 'keyword triggers',
  };

  const suggestedPlan: PlanTier = planTier === 'free' ? 'plus' : 'pro';

  return {
    title: `${labels[limitType]} limit reached`,
    message: `You've used all ${formatLimit(result.limit)} ${labels[limitType]} this month. Upgrade to ${suggestedPlan.charAt(0).toUpperCase() + suggestedPlan.slice(1)} for more.`,
    limitType,
    currentPlan: planTier,
    suggestedPlan,
    upgradeUrl: '/settings',
  };
}
