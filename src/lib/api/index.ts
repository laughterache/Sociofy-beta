// ═══════════════════════════════════════════════════════════
// Sociofy — API Barrel Export
// Import everything from one place: import { authService, ... } from '@/lib/api'
// ═══════════════════════════════════════════════════════════

// Core
export { api, apiRequest, ApiRequestError, setAuthToken, getAuthToken, getRateLimitInfo } from './client';

// Types
export type * from './types';
export { PLAN_LIMITS, RESERVED_USERNAMES } from './types';

// Services
export { authService } from './auth.service';
export { postsService } from './posts.service';
export { autodmService } from './autodm.service';
export { captionsService } from './captions.service';
export { analyticsService } from './analytics.service';
export { bioService } from './bio.service';
export { billingService, detectPaymentProvider } from './billing.service';
export { notificationsService } from './notifications.service';

// Plan enforcement
export {
  checkLimit, canRemoveBranding, getAnalyticsWindowDays,
  getQueuePriority, formatLimit, formatRemaining, getUpgradePrompt,
} from './planLimits';
