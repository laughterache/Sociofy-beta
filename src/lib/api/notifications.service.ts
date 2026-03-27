// ═══════════════════════════════════════════════════════════
// Sociofy — Notifications Service
// Backend Flow §16: Notification System
// ═══════════════════════════════════════════════════════════

import { api } from './client';
import type { Notification, NotificationType } from './types';

const USE_MOCK = !import.meta.env.VITE_API_URL;

function mockDelay(ms = 400): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Mock Storage ──────────────────────────────────────────

function getMockNotifications(): Notification[] {
  try {
    return JSON.parse(localStorage.getItem('sociofy_notifications') || '[]');
  } catch { return []; }
}

function saveMockNotifications(items: Notification[]) {
  localStorage.setItem('sociofy_notifications', JSON.stringify(items));
}

// Seed defaults if empty
function ensureMockNotifications(): Notification[] {
  let items = getMockNotifications();
  if (items.length === 0) {
    items = [
      {
        id: 'n_001', user_id: 'usr_mock_001', type: 'post_success' as NotificationType,
        title: 'Posted to all platforms', body: 'Your post was published to Instagram, YouTube, and TikTok.',
        metadata: null, read: false, created_at: new Date(Date.now() - 3600_000).toISOString(),
      },
      {
        id: 'n_002', user_id: 'usr_mock_001', type: 'plan_limit_approaching' as NotificationType,
        title: 'Approaching post limit', body: 'You\'ve used 10 of 12 posts this month.',
        metadata: { current_count: 10, limit: 12 }, read: false,
        created_at: new Date(Date.now() - 86400_000).toISOString(),
      },
      {
        id: 'n_003', user_id: 'usr_mock_001', type: 'token_expired' as NotificationType,
        title: 'Pinterest needs reconnecting', body: 'Your Pinterest connection has expired. Reconnect to keep publishing.',
        metadata: { platform: 'pinterest' }, read: true,
        created_at: new Date(Date.now() - 172800_000).toISOString(),
      },
    ];
    saveMockNotifications(items);
  }
  return items;
}

// ─── Notifications Service ─────────────────────────────────

export const notificationsService = {

  // ── Get Notifications ─────────────────────────────────
  async getNotifications(limit = 50): Promise<Notification[]> {
    if (USE_MOCK) {
      await mockDelay();
      return ensureMockNotifications().slice(0, limit);
    }
    return api.get(`/notifications?limit=${limit}`);
  },

  // ── Get Unread Count ──────────────────────────────────
  async getUnreadCount(): Promise<number> {
    if (USE_MOCK) {
      await mockDelay(200);
      return ensureMockNotifications().filter((n) => !n.read).length;
    }
    const data = await api.get<{ count: number }>('/notifications/unread-count');
    return data.count;
  },

  // ── Mark Read ─────────────────────────────────────────
  async markRead(id: string): Promise<void> {
    if (USE_MOCK) {
      await mockDelay(200);
      const items = getMockNotifications();
      const item = items.find((n) => n.id === id);
      if (item) item.read = true;
      saveMockNotifications(items);
      return;
    }
    return api.patch(`/notifications/${id}/read`);
  },

  // ── Mark All Read ─────────────────────────────────────
  async markAllRead(): Promise<void> {
    if (USE_MOCK) {
      await mockDelay(300);
      const items = getMockNotifications().map((n) => ({ ...n, read: true }));
      saveMockNotifications(items);
      return;
    }
    return api.patch('/notifications/read-all');
  },

  // ── Delete Notification ───────────────────────────────
  async deleteNotification(id: string): Promise<void> {
    if (USE_MOCK) {
      await mockDelay(200);
      const items = getMockNotifications().filter((n) => n.id !== id);
      saveMockNotifications(items);
      return;
    }
    return api.delete(`/notifications/${id}`);
  },

  // ── Create Mock Notification (for testing) ────────────
  createMockNotification(
    type: NotificationType,
    title: string,
    body: string
  ): void {
    const items = getMockNotifications();
    items.unshift({
      id: `n_${Date.now()}`, user_id: 'usr_mock_001', type, title, body,
      metadata: null, read: false, created_at: new Date().toISOString(),
    });
    saveMockNotifications(items);
  },
};
