// ═══════════════════════════════════════════════════════════
// Sociofy — Platforms Service
// ═══════════════════════════════════════════════════════════

import { apiRequest } from './client';
import type { PlatformType } from './types';

export interface ConnectedPlatform {
  platform: PlatformType;
  platform_user_id: string;
  status: 'connected' | 'error' | 'disconnected';
}

export const platformsService = {
  // Fetch connected platforms for the current user
  async getConnectedPlatforms(): Promise<ConnectedPlatform[]> {
    return apiRequest<ConnectedPlatform[]>('/platforms/status');
  },

  // Start connection flow
  async getConnectUrl(platform: PlatformType): Promise<{ url: string }> {
    return apiRequest<{ url: string }>(`/platforms/${platform}/connect`);
  },
};
