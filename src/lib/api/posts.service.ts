// ═══════════════════════════════════════════════════════════
// Sociofy — Posts Service
// Backend Flow §5-6: Media Upload & Multi-Platform Publishing
// ═══════════════════════════════════════════════════════════

import { api } from './client';
import type {
  PublishRequest, PresignedUrlResponse, PublishResponse,
  PostStatusResponse, Post, PaginatedResponse, PlatformType,
} from './types';

const USE_MOCK = !import.meta.env.VITE_API_URL;

function mockDelay(ms = 800): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Mock Post Status Simulation ───────────────────────────

const mockPostStatuses = new Map<string, PostStatusResponse>();

function simulatePublish(postId: string, platforms: PlatformType[]) {
  const status: PostStatusResponse = {
    post_id: postId,
    overall_status: 'scheduled',
    platforms: {},
  };
  platforms.forEach((p) => {
    status.platforms[p] = { status: 'pending' };
  });
  mockPostStatuses.set(postId, status);

  // Simulate progressive platform publishing
  platforms.forEach((platform, i) => {
    setTimeout(() => {
      const s = mockPostStatuses.get(postId);
      if (!s) return;
      s.platforms[platform] = { status: 'posting' };
    }, 1000 + i * 2000);

    setTimeout(() => {
      const s = mockPostStatuses.get(postId);
      if (!s) return;
      const success = Math.random() > 0.1; // 90% success rate
      s.platforms[platform] = success
        ? { status: 'posted', posted_at: new Date().toISOString() }
        : { status: 'error', error: `${platform} API temporarily unavailable` };

      // Update overall status
      const statuses = Object.values(s.platforms).map((p) => p.status);
      if (statuses.every((st) => st === 'posted')) s.overall_status = 'completed';
      else if (statuses.every((st) => st === 'error')) s.overall_status = 'failed';
      else if (statuses.some((st) => st === 'posted') && statuses.some((st) => st === 'error'))
        s.overall_status = 'partial';
    }, 3000 + i * 2000);
  });
}

// ─── Posts Service ─────────────────────────────────────────

export const postsService = {

  // ── Get Presigned Upload URL ──────────────────────────
  async getPresignedUrl(
    filename: string, contentType: string, fileSize: number
  ): Promise<PresignedUrlResponse> {
    if (USE_MOCK) {
      await mockDelay(300);
      const key = `uploads/mock_user/${crypto.randomUUID()}/${filename}`;
      return {
        presigned_url: `https://mock-r2.sociofy.bio/${key}`,
        object_key: key,
        expires_at: new Date(Date.now() + 900_000).toISOString(),
      };
    }
    return api.post<PresignedUrlResponse>('/posts/presign', {
      filename, content_type: contentType, file_size: fileSize,
    });
  },

  // ── Upload Media (direct to R2) ──────────────────────
  async uploadMedia(
    presignedUrl: string,
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<void> {
    if (USE_MOCK) {
      // Simulate upload progress
      for (let pct = 0; pct <= 100; pct += 10) {
        await mockDelay(200);
        onProgress?.(pct);
      }
      return;
    }

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', presignedUrl, true);
      xhr.setRequestHeader('Content-Type', file.type);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => (xhr.status === 200 ? resolve() : reject(new Error(`Upload failed: ${xhr.status}`)));
      xhr.onerror = () => reject(new Error('Upload failed: network error'));
      xhr.send(file);
    });
  },

  // ── Publish Post ──────────────────────────────────────
  async publish(request: PublishRequest): Promise<PublishResponse> {
    if (USE_MOCK) {
      await mockDelay(600);
      const postId = `post_${Date.now()}`;
      simulatePublish(postId, request.platforms);
      return { post_id: postId, status: 'queued', platforms: request.platforms };
    }
    return api.post<PublishResponse>('/posts/publish', request);
  },

  // ── Get Post Status (for polling) ────────────────────
  async getPostStatus(postId: string): Promise<PostStatusResponse> {
    if (USE_MOCK) {
      await mockDelay(200);
      return mockPostStatuses.get(postId) || {
        post_id: postId,
        overall_status: 'failed',
        platforms: {},
      };
    }
    return api.get<PostStatusResponse>(`/posts/${postId}/status`);
  },

  // ── List Posts ────────────────────────────────────────
  async listPosts(page = 1, limit = 20): Promise<PaginatedResponse<Post>> {
    if (USE_MOCK) {
      await mockDelay(400);
      return { data: [], total: 0, page, limit, has_more: false };
    }
    return api.get<PaginatedResponse<Post>>(`/posts?page=${page}&limit=${limit}`);
  },

  // ── Get Monthly Post Count ────────────────────────────
  async getMonthlyPostCount(): Promise<{ count: number; limit: number; remaining: number }> {
    if (USE_MOCK) {
      return { count: 3, limit: Infinity, remaining: Infinity };
    }
    return api.get('/posts/monthly-count');
  },
};
