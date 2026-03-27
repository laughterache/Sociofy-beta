// ═══════════════════════════════════════════════════════════
// Sociofy — Analytics Service
// Backend Flow §9: Analytics Pipeline
// ═══════════════════════════════════════════════════════════

import { api } from './client';
import type { AnalyticsDaily, PlatformType } from './types';

const USE_MOCK = !import.meta.env.VITE_API_URL;

function mockDelay(ms = 500): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Mock Data Generator ───────────────────────────────────

function generateMockAnalytics(
  days: number,
  platforms: PlatformType[]
): AnalyticsDaily[] {
  const results: AnalyticsDaily[] = [];
  const today = new Date();

  for (let d = 0; d < days; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    const dateStr = date.toISOString().split('T')[0];

    platforms.forEach((platform) => {
      results.push({
        id: `ana_${dateStr}_${platform}`,
        user_id: 'usr_mock_001',
        platform,
        date: dateStr,
        followers: 120_000 + Math.floor(Math.random() * 5_000) - d * 50,
        reach: Math.floor(Math.random() * 50_000) + 10_000,
        engagement_count: Math.floor(Math.random() * 5_000) + 500,
      });
    });
  }

  return results;
}

// ─── Analytics Summary Types ───────────────────────────────

export interface AnalyticsSummary {
  total_followers: number;
  total_reach: number;
  total_engagement: number;
  follower_change: number;
  reach_change: number;
  engagement_change: number;
  per_platform: Record<string, {
    followers: number;
    reach: number;
    engagement: number;
  }>;
}

// ─── Analytics Service ─────────────────────────────────────

export const analyticsService = {

  // ── Get Daily Analytics ───────────────────────────────
  async getDailyAnalytics(
    days = 7,
    platforms?: PlatformType[]
  ): Promise<AnalyticsDaily[]> {
    if (USE_MOCK) {
      await mockDelay();
      const defaultPlatforms: PlatformType[] = platforms || ['instagram', 'youtube', 'tiktok'];
      return generateMockAnalytics(days, defaultPlatforms);
    }
    const params = new URLSearchParams({ days: String(days) });
    if (platforms) params.set('platforms', platforms.join(','));
    return api.get(`/analytics/daily?${params}`);
  },

  // ── Get Analytics Summary ─────────────────────────────
  async getSummary(days = 7): Promise<AnalyticsSummary> {
    if (USE_MOCK) {
      await mockDelay();
      return {
        total_followers: 124_300,
        total_reach: 2_840_000,
        total_engagement: 48_200,
        follower_change: 12.4,
        reach_change: 8.7,
        engagement_change: -2.1,
        per_platform: {
          instagram: { followers: 68_200, reach: 1_540_000, engagement: 28_400 },
          youtube: { followers: 34_100, reach: 890_000, engagement: 12_300 },
          tiktok: { followers: 22_000, reach: 410_000, engagement: 7_500 },
        },
      };
    }
    return api.get(`/analytics/summary?days=${days}`);
  },

  // ── Manual Refresh (30-min cooldown) ──────────────────
  async refreshAnalytics(): Promise<{ message: string }> {
    if (USE_MOCK) {
      const lastRefresh = localStorage.getItem('sociofy_analytics_refresh');
      if (lastRefresh && Date.now() - parseInt(lastRefresh) < 30 * 60 * 1000) {
        throw new Error('You can refresh once every 30 minutes.');
      }
      await mockDelay(1000);
      localStorage.setItem('sociofy_analytics_refresh', String(Date.now()));
      return { message: 'Analytics refresh queued. Data will update shortly.' };
    }
    return api.get('/analytics/refresh');
  },

  // ── Get AutoDM Stats ──────────────────────────────────
  async getAutoDMStats(): Promise<{ dms_sent: number; hours_saved: number }> {
    if (USE_MOCK) {
      return { dms_sent: 4_218, hours_saved: 147 };
    }
    return api.get('/analytics/autodm-stats');
  },
};
