// ═══════════════════════════════════════════════════════════
// Sociofy — AI Captions Service
// Backend Flow §8: AI Smart Captions Pipeline
// ═══════════════════════════════════════════════════════════

import { api } from './client';
import type {
  CaptionGenerateRequest, CaptionGenerateResponse,
  CaptionResultResponse, PlatformType,
} from './types';

const USE_MOCK = !import.meta.env.VITE_API_URL;

function mockDelay(ms = 800): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Mock Caption Templates ────────────────────────────────

const MOCK_CAPTIONS: Record<PlatformType, string> = {
  instagram: "✨ Creating moments that matter. Every day is a chance to build something beautiful — and today was no different.\n\nWhat's your favorite way to stay inspired? Drop it below 👇\n\n#CreatorLife #ContentCreator #Sociofy #BuildInPublic #DailyMotivation",
  tiktok: "POV: You stopped scrolling and started creating 🚀 This is your sign to start today",
  youtube: "In today's video, I'm breaking down my entire creative workflow — from ideation to final publish. Whether you're just starting out or looking to level up, these strategies will help you grow faster.\n\n⏱️ Timestamps:\n0:00 - Intro\n1:30 - Content ideation\n4:00 - Production tips\n7:00 - Publishing strategy\n10:00 - Growth hacks\n\n📌 Tools mentioned in this video:\n• Sociofy — https://sociofy.bio\n\n🔔 Don't forget to subscribe for more creator tips!",
  pinterest: "Curating a life worth pinning 📌 Discover fresh inspiration for your creative journey. From aesthetic mood boards to actionable tips — this is where ideas come to life. Save this for later! ✨",
  facebook: "Happy to share what I've been working on! 🎉 Sometimes the best things take time, and this one was worth the wait. Would love to hear your thoughts — what do you think? Let me know in the comments!",
  linkedin: "Excited to share my latest project. Building in public has taught me so much about consistency, community, and creating value. Here's what I learned this week. 💡",
};

// ─── Mock Store ────────────────────────────────────────────

const mockResults = new Map<string, CaptionResultResponse>();

// ─── Captions Service ──────────────────────────────────────

export const captionsService = {

  // ── Generate Captions ─────────────────────────────────
  async generateCaptions(data: CaptionGenerateRequest): Promise<CaptionGenerateResponse> {
    const requestId = `cap_${Date.now()}`;

    if (USE_MOCK) {
      await mockDelay(400);

      // Simulate async generation completing after 2s
      mockResults.set(requestId, { request_id: requestId, status: 'generating' });

      setTimeout(() => {
        const captions: Partial<Record<PlatformType, string>> = {};
        data.platforms.forEach((p) => {
          captions[p] = MOCK_CAPTIONS[p] || `Caption for ${p}: ${data.content_description}`;
        });
        mockResults.set(requestId, {
          request_id: requestId,
          status: 'complete',
          captions,
        });
      }, 2000);

      return { request_id: requestId, status: 'generating' };
    }

    return api.post<CaptionGenerateResponse>('/captions/generate', data);
  },

  // ── Poll Caption Status ───────────────────────────────
  async getCaptionStatus(requestId: string): Promise<CaptionResultResponse> {
    if (USE_MOCK) {
      await mockDelay(200);
      return mockResults.get(requestId) || {
        request_id: requestId,
        status: 'error',
      };
    }
    return api.get(`/captions/${requestId}/status`);
  },

  // ── Get Remaining Credits ─────────────────────────────
  async getCreditsRemaining(): Promise<{ used: number; limit: number; remaining: number }> {
    if (USE_MOCK) {
      return { used: 8, limit: Infinity, remaining: Infinity };
    }
    return api.get('/captions/credits');
  },
};
