// ═══════════════════════════════════════════════════════════
// Sociofy — AutoDM Service
// Backend Flow §7: AutoDM Pipeline
// ═══════════════════════════════════════════════════════════

import { api } from './client';
import type {
  Automation, AutomationCreateRequest, AutomationStatus,
  PaginatedResponse,
} from './types';

const USE_MOCK = !import.meta.env.VITE_API_URL;

function mockDelay(ms = 600): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Mock Storage ──────────────────────────────────────────

function getMockAutomations(): Automation[] {
  try {
    return JSON.parse(localStorage.getItem('sociofy_automations') || '[]');
  } catch { return []; }
}

function saveMockAutomations(items: Automation[]) {
  localStorage.setItem('sociofy_automations', JSON.stringify(items));
}

// ─── AutoDM Service ────────────────────────────────────────

export interface AutomationStats {
  total_events: number;
  dms_sent: number;
  dms_failed: number;
  dms_skipped: number;
  comments_replied: number;
}

export const autodmService = {

  // ── Create Automation ─────────────────────────────────
  async createAutomation(data: AutomationCreateRequest): Promise<Automation> {
    if (USE_MOCK) {
      await mockDelay(800);
      const automation: Automation = {
        id: `auto_${Date.now()}`,
        user_id: 'usr_mock_001',
        post_id: data.post_id,
        trigger_type: data.trigger_type,
        trigger_keywords: data.trigger_keyword ? [data.trigger_keyword] : null,
        reply_message: data.reply_message,
        reply_comment: data.reply_comment ?? null,
        reply_comment_variations: data.reply_comment_variations,
        button_text: data.button_text ?? null,
        button_url: data.button_url ?? null,
        status: 'active',
        created_at: new Date().toISOString(),
      };
      const all = getMockAutomations();
      all.unshift(automation);
      saveMockAutomations(all);
      return automation;
    }
    return api.post<Automation>('/automations', data);
  },

  // ── List Automations ──────────────────────────────────
  async listAutomations(page = 1, limit = 20): Promise<PaginatedResponse<Automation>> {
    if (USE_MOCK) {
      await mockDelay(400);
      const all = getMockAutomations();
      return {
        data: all.slice((page - 1) * limit, page * limit),
        total: all.length, page, limit,
        has_more: page * limit < all.length,
      };
    }
    return api.get(`/automations?page=${page}&limit=${limit}`);
  },

  // ── Get Single Automation ─────────────────────────────
  async getAutomation(id: string): Promise<Automation> {
    if (USE_MOCK) {
      await mockDelay(300);
      const found = getMockAutomations().find((a) => a.id === id);
      if (!found) throw new Error('Automation not found');
      return found;
    }
    return api.get(`/automations/${id}`);
  },

  // ── Toggle Automation Status ──────────────────────────
  async toggleAutomation(id: string, status: AutomationStatus): Promise<Automation> {
    if (USE_MOCK) {
      await mockDelay(400);
      const all = getMockAutomations();
      const idx = all.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error('Automation not found');
      all[idx].status = status;
      saveMockAutomations(all);
      return all[idx];
    }
    return api.patch(`/automations/${id}`, { status });
  },

  // ── Delete Automation ─────────────────────────────────
  async deleteAutomation(id: string): Promise<void> {
    if (USE_MOCK) {
      await mockDelay(400);
      const all = getMockAutomations().filter((a) => a.id !== id);
      saveMockAutomations(all);
      return;
    }
    return api.delete(`/automations/${id}`);
  },

  // ── Get Automation Stats ──────────────────────────────
  async getAutomationStats(id: string): Promise<AutomationStats> {
    if (USE_MOCK) {
      await mockDelay(300);
      return {
        total_events: Math.floor(Math.random() * 500) + 100,
        dms_sent: Math.floor(Math.random() * 400) + 50,
        dms_failed: Math.floor(Math.random() * 10),
        dms_skipped: Math.floor(Math.random() * 30),
        comments_replied: Math.floor(Math.random() * 350) + 50,
      };
    }
    return api.get(`/automations/${id}/stats`);
  },

  // ── Get Monthly DM Count ──────────────────────────────
  async getMonthlyDMCount(): Promise<{ count: number; limit: number }> {
    if (USE_MOCK) {
      return { count: 1_240, limit: Infinity };
    }
    return api.get('/automations/monthly-dm-count');
  },
};
