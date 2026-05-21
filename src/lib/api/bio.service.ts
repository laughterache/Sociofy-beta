// ═══════════════════════════════════════════════════════════
// Sociofy — Link-in-Bio Service
// Backend Flow §10: Link-in-Bio System
// ═══════════════════════════════════════════════════════════

import { api } from './client';
import type {
  BioPage, BioLink, BioClaimRequest, BioClaimResponse,
  BioLinkAddRequest, UsernameCheckResponse,
} from './types';
import { RESERVED_USERNAMES } from './types';

const USE_MOCK = !import.meta.env.VITE_API_URL;

function mockDelay(ms = 500): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Mock Storage ──────────────────────────────────────────

function getMockBioPage(): BioPage | null {
  try {
    const stored = localStorage.getItem('sociofy_bio_page');
    return stored ? JSON.parse(stored) : null;
  } catch { return null; }
}

function saveMockBioPage(page: BioPage) {
  localStorage.setItem('sociofy_bio_page', JSON.stringify(page));
}

const TAKEN_USERNAMES = ['alexrivera', 'sociofy', 'demo', 'creator', 'admin'];

// ─── Bio Service ───────────────────────────────────────────

export const bioService = {

  // ── Check Username Availability ───────────────────────
  async checkUsername(username: string): Promise<UsernameCheckResponse> {
    if (USE_MOCK) {
      await mockDelay(400);
      const lower = username.toLowerCase();

      if (lower.length < 3) {
        return { available: false, message: 'Username must be at least 3 characters.' };
      }
      if (lower.length > 30) {
        return { available: false, message: 'Username must be 30 characters or fewer.' };
      }
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return { available: false, message: 'Only letters, numbers, and underscores allowed.' };
      }
      if (RESERVED_USERNAMES.includes(lower)) {
        return { available: false, message: 'This username is reserved.' };
      }
      if (TAKEN_USERNAMES.includes(lower)) {
        return { available: false, message: 'Already taken. Try another.' };
      }

      return { available: true, message: 'Available! This username is yours.' };
    }
    return api.get(`/bio/check-username?username=${encodeURIComponent(username)}`);
  },

  // ── Claim Username ────────────────────────────────────
  async claimUsername(data: BioClaimRequest): Promise<BioClaimResponse> {
    if (USE_MOCK) {
      await mockDelay(800);
      const page: BioPage = {
        id: `bio_${Date.now()}`,
        user_id: 'usr_mock_001',
        username: data.username.toLowerCase(),
        links: [],
        branding_enabled: true,
        created_at: new Date().toISOString(),
        theme_id: 'minimal',
        button_style: 'rounded',
        font_family: 'inter',
        custom_bg: null,
        custom_color: null,
      };
      saveMockBioPage(page);
      TAKEN_USERNAMES.push(data.username.toLowerCase());
      return {
        username: data.username.toLowerCase(),
        url: `https://sociofy.bio/@${data.username.toLowerCase()}`,
      };
    }
    return api.post<BioClaimResponse>('/bio/claim', data);
  },

  // ── Get Bio Page ──────────────────────────────────────
  async getBioPage(): Promise<BioPage | null> {
    if (USE_MOCK) {
      await mockDelay(300);
      const page = getMockBioPage();
      if (page) {
        page.theme_id = page.theme_id || 'minimal';
        page.button_style = page.button_style || 'rounded';
        page.font_family = page.font_family || 'inter';
        page.custom_bg = page.custom_bg || null;
        page.custom_color = page.custom_color || null;
      }
      return page;
    }
    try {
      return await api.get<BioPage>('/bio');
    } catch { return null; }
  },

  // ── Get Bio Page by Username (public, unauthenticated) ──
  async getBioPageByUsername(username: string): Promise<BioPage | null> {
    if (USE_MOCK) {
      await mockDelay(300);
      const page = getMockBioPage();
      if (page && page.username.toLowerCase() === username.toLowerCase()) {
        return page;
      }
      // Return demo page for mock mode
      if (username.toLowerCase() === 'demo') {
        return {
          id: "mock",
          user_id: "mock",
          username: 'demo',
          links: [
            { id: '1', title: 'My Latest Video', url: 'https://youtube.com', position: 0, active: true },
            { id: '2', title: 'Follow on Instagram', url: 'https://instagram.com', position: 1, active: true }
          ],
          theme_id: 'minimal',
          button_style: 'rounded',
          font_family: 'inter',
          branding_enabled: true,
          custom_bg: null,
          custom_color: null,
          created_at: new Date().toISOString()
        };
      }
      return null;
    }
    try {
      return await api.get<BioPage>(`/bio/${encodeURIComponent(username.toLowerCase())}`);
    } catch { return null; }
  },

  // ── Get Links ─────────────────────────────────────────
  async getLinks(): Promise<BioLink[]> {
    if (USE_MOCK) {
      await mockDelay(300);
      return getMockBioPage()?.links || [];
    }
    return api.get<BioLink[]>('/bio/links');
  },

  // ── Add Link ──────────────────────────────────────────
  async addLink(data: BioLinkAddRequest): Promise<{ link_id: string; links: BioLink[] }> {
    if (USE_MOCK) {
      await mockDelay(400);
      const page = getMockBioPage();
      if (!page) throw new Error('No bio page claimed yet.');
      const newLink: BioLink = {
        id: `link_${Date.now()}`,
        title: data.title,
        url: data.url,
        position: data.position ?? page.links.length,
        active: true,
      };
      page.links.push(newLink);
      saveMockBioPage(page);
      return { link_id: newLink.id, links: page.links };
    }
    return api.post('/bio/links', data);
  },

  // ── Update Link ───────────────────────────────────────
  async updateLink(linkId: string, data: Partial<BioLinkAddRequest>): Promise<BioLink> {
    if (USE_MOCK) {
      await mockDelay(300);
      const page = getMockBioPage();
      if (!page) throw new Error('No bio page claimed yet.');
      const link = page.links.find((l) => l.id === linkId);
      if (!link) throw new Error('Link not found');
      if (data.title) link.title = data.title;
      if (data.url) link.url = data.url;
      saveMockBioPage(page);
      return link;
    }
    return api.patch(`/bio/links/${linkId}`, data);
  },

  // ── Reorder Links ─────────────────────────────────────
  async reorderLinks(linkIds: string[]): Promise<BioLink[]> {
    if (USE_MOCK) {
      await mockDelay(300);
      const page = getMockBioPage();
      if (!page) throw new Error('No bio page claimed yet.');
      const reordered = linkIds
        .map((id, i) => {
          const link = page.links.find((l) => l.id === id);
          if (link) return { ...link, position: i };
          return null;
        })
        .filter(Boolean) as BioLink[];
      page.links = reordered;
      saveMockBioPage(page);
      return reordered;
    }
    return api.patch('/bio/links/reorder', { link_ids: linkIds });
  },

  // ── Delete Link ───────────────────────────────────────
  async deleteLink(linkId: string): Promise<void> {
    if (USE_MOCK) {
      await mockDelay(300);
      const page = getMockBioPage();
      if (!page) return;
      page.links = page.links.filter((l) => l.id !== linkId);
      saveMockBioPage(page);
      return;
    }
    return api.delete(`/bio/links/${linkId}`);
  },

  // ── Toggle Link Active ────────────────────────────────
  async toggleLink(linkId: string, active: boolean): Promise<BioLink[]> {
    if (USE_MOCK) {
      await mockDelay(200);
      const page = getMockBioPage();
      if (!page) throw new Error('No bio page claimed yet.');
      const link = page.links.find((l) => l.id === linkId);
      if (link) link.active = active;
      saveMockBioPage(page);
      return page.links;
    }
    return api.patch(`/bio/links/${linkId}`, { active });
  },

  // ── Update Theme ──────────────────────────────────────
  async updateTheme(themeData: Partial<import('./types').BioTheme>): Promise<BioPage> {
    if (USE_MOCK) {
      await mockDelay(300);
      const page = getMockBioPage();
      if (!page) throw new Error('No bio page claimed yet.');
      
      if (themeData.theme_id) page.theme_id = themeData.theme_id;
      if (themeData.button_style) page.button_style = themeData.button_style;
      if (themeData.font_family) page.font_family = themeData.font_family;
      if (themeData.custom_bg !== undefined) page.custom_bg = themeData.custom_bg;
      if (themeData.custom_color !== undefined) page.custom_color = themeData.custom_color;
      
      saveMockBioPage(page);
      return page;
    }
    return api.patch('/bio/theme', themeData);
  },
};
