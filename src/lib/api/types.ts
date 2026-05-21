// ═══════════════════════════════════════════════════════════
// Sociofy — API Type Definitions
// ═══════════════════════════════════════════════════════════

// ─── Enums ─────────────────────────────────────────────────

export type PlanTier = 'free' | 'plus' | 'pro';
export type UserStatus = 'active' | 'deleted';
export type PlatformType = 'instagram' | 'facebook' | 'youtube' | 'tiktok' | 'pinterest' | 'linkedin';
export type ConnectionStatus = 'connected' | 'expired' | 'disconnected';
export type MediaType = 'video' | 'image';
export type PostStatus = 'draft' | 'scheduled' | 'completed' | 'partial' | 'failed';
export type PostPlatformStatus = 'pending' | 'posting' | 'posted' | 'error';
export type TriggerType = 'comment' | 'story_reply' | 'incoming_dm' | 'live_comment';
export type AutomationStatus = 'active' | 'paused' | 'stopped';
export type DMStatus = 'queued' | 'sent' | 'error' | 'skipped';
export type CaptionTone = 'punchy' | 'balanced' | 'storytelling';

export type NotificationType =
  | 'post_success' | 'post_partial' | 'post_failed'
  | 'token_expired' | 'autodm_error' | 'platform_api_down'
  | 'plan_limit_approaching' | 'plan_limit_reached'
  | 'upgrade_success' | 'payment_failed' | 'subscription_ended';

// ─── Database Row Types ────────────────────────────────────

export interface User {
  id: string;
  email: string;
  password_hash: string | null;
  name: string;
  niche: string | null;
  plan_tier: PlanTier;
  two_fa_enabled: boolean;
  phone_number: string | null;
  referral_code: string | null;
  referred_by: string | null;
  join_date: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_ends_at: string | null;
  sessions_invalidated_at: string | null;
  status: UserStatus;
  deleted_at: string | null;
  promo_active: boolean | null;
  promo_claimed_at: string | null;
}

export interface SocialAccount {
  id: string;
  user_id: string;
  platform: PlatformType;
  platform_user_id: string;
  access_token_enc: string;
  access_token_iv: string;
  refresh_token_enc: string | null;
  refresh_token_iv: string | null;
  token_expires_at: string | null;
  status: ConnectionStatus;
  connected_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  content_text: string | null;
  media_url: string;
  media_type: MediaType;
  scheduled_time: string | null;
  status: PostStatus;
  created_at: string;
}

export interface PostPlatform {
  id: string;
  post_id: string;
  platform: PlatformType;
  generated_caption: string | null;
  platform_post_id: string | null;
  status: PostPlatformStatus;
  error_message: string | null;
  posted_at: string | null;
}

export interface Automation {
  id: string;
  user_id: string;
  post_id: string | null;
  trigger_type: TriggerType;
  trigger_keywords: string[] | null;
  reply_message: string;
  reply_comment: string | null;
  reply_comment_variations: string[] | null;
  button_text: string | null;
  button_url: string | null;
  status: AutomationStatus;
  created_at: string;
}

export interface AutomationEvent {
  id: string;
  automation_id: string | null;
  post_id: string;
  comment_id: string;
  comment_user_id: string;
  comment_text: string | null;
  received_at: string;
  processed: boolean;
}

export interface DMJob {
  id: string;
  automation_id: string;
  recipient_user_id: string;
  message_text: string;
  button_text: string | null;
  button_url: string | null;
  status: DMStatus;
  priority: number;
  created_at: string;
  sent_at: string | null;
}

export interface DMHistory {
  id: string;
  automation_id: string | null;
  recipient_user_id: string;
  message_text: string;
  platform_message_id: string | null;
  sent_at: string;
}

export interface AnalyticsDaily {
  id: string;
  user_id: string;
  platform: PlatformType;
  date: string;
  followers: number | null;
  reach: number | null;
  engagement_count: number | null;
}

export type BioThemeId = 'minimal' | 'glass' | 'bold' | 'gradient' | 'neon';
export type BioButtonStyle = 'pill' | 'rounded' | 'sharp' | 'outline';
export type BioFontFamily = 'inter' | 'outfit' | 'space-grotesk';

export interface BioTheme {
  theme_id: BioThemeId;
  button_style: BioButtonStyle;
  font_family: BioFontFamily;
  custom_bg: string | null;
  custom_color: string | null;
}

export interface BioPage extends BioTheme {
  id: string;
  user_id: string;
  username: string;
  links: BioLink[];
  branding_enabled: boolean;
  created_at: string;
}

export interface BioLink {
  id: string;
  title: string;
  url: string;
  position: number;
  active: boolean;
}

export interface CaptionUsage {
  id: string;
  user_id: string;
  platform_count: number;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  metadata: Record<string, unknown> | null;
  read: boolean;
  created_at: string;
}

export interface SessionLog {
  id: string;
  user_id: string;
  device: string | null;
  ip_address: string | null;
  user_agent: string | null;
  login_at: string;
  active: boolean;
}

export interface AbuseEvent {
  id: string;
  user_id: string | null;
  event_type: string;
  detail: Record<string, unknown> | null;
  ip_address: string | null;
  flagged_at: string;
}

// ─── API Request Types ─────────────────────────────────────

export interface SignupEmailRequest {
  name: string;
  email: string;
  password: string;
  phone_number: string;
}

export interface VerifyOtpRequest {
  phone_number: string;
  otp: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface PublishRequest {
  object_key: string;
  media_type: MediaType;
  platforms: PlatformType[];
  captions: Partial<Record<PlatformType, string>>;
  scheduled_time: string | null;
}

export interface CaptionGenerateRequest {
  content_description: string;
  tone: CaptionTone;
  platforms: PlatformType[];
}

export interface AutomationCreateRequest {
  post_id: string | null;
  trigger_type: TriggerType;
  trigger_keyword: string | null;
  reply_message: string;
  reply_comment: string | null;
  reply_comment_variations: string[];
  button_text?: string;
  button_url?: string;
}

export interface BioClaimRequest {
  username: string;
}

export interface BioLinkAddRequest {
  title: string;
  url: string;
  position?: number;
}

export interface CheckoutRequest {
  plan: 'plus' | 'pro';
  provider: 'stripe' | 'razorpay';
}

// ─── API Response Types ────────────────────────────────────

export interface ApiError {
  error: string;
  message: string;
  details?: Record<string, string>;
  request_id?: string;
}

export interface PlanLimitError extends ApiError {
  error: 'plan_limit_exceeded';
  limit_type: string;
  current_count: number;
  limit: number;
  resets_at: string;
  upgrade_available: boolean;
  upgrade_url: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

export interface OtpSentResponse {
  message: string;
  phone_last4: string;
  user_id?: string;
}

export interface AuthTokenResponse {
  user: Pick<User, 'id' | 'name' | 'email' | 'plan_tier' | 'niche'>;
  token: string;
  expires_at: string;
}

export interface PresignedUrlResponse {
  presigned_url: string;
  object_key: string;
  expires_at: string;
}

export interface PublishResponse {
  post_id: string;
  status: 'queued';
  platforms: PlatformType[];
}

export interface PostStatusResponse {
  post_id: string;
  overall_status: PostStatus;
  platforms: Record<string, {
    status: PostPlatformStatus;
    posted_at?: string;
    error?: string;
  }>;
}

export interface CaptionGenerateResponse {
  request_id: string;
  status: 'generating';
}

export interface CaptionResultResponse {
  request_id: string;
  status: 'generating' | 'complete' | 'error';
  captions?: Partial<Record<PlatformType, string>>;
}

export interface UsernameCheckResponse {
  available: boolean;
  message: string;
}

export interface BioClaimResponse {
  username: string;
  url: string;
}

export interface CheckoutResponse {
  checkout_url?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
  key_id?: string;
}

export interface BillingStatusResponse {
  plan_tier: PlanTier;
  provider: 'stripe' | 'razorpay' | null;
  subscription_id: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
}

// ─── Plan Limit Constants ──────────────────────────────────

export const PLAN_LIMITS = {
  free: {
    posts_per_month: 12,
    caption_credits_per_month: 20,
    autodm_per_month: 10_000,
    keywords_per_automation: 1,
    analytics_window_days: 7,
    branding_removable: false,
    queue_priority: 10,
  },
  plus: {
    posts_per_month: 60,
    caption_credits_per_month: 200,
    autodm_per_month: 25_000,
    keywords_per_automation: Infinity,
    analytics_window_days: 30,
    branding_removable: true,
    queue_priority: 5,
  },
  pro: {
    posts_per_month: Infinity,
    caption_credits_per_month: Infinity,
    autodm_per_month: Infinity,
    keywords_per_automation: Infinity,
    analytics_window_days: 30,
    branding_removable: true,
    queue_priority: 1,
  },
} as const;

// ─── Reserved Usernames ────────────────────────────────────

export const RESERVED_USERNAMES = [
  'admin', 'api', 'settings', 'support', 'login', 'signup',
  'pricing', 'dashboard', 'help', 'about', 'terms', 'privacy',
  'blog', 'docs', 'status', 'connect', 'sociofy', 'root',
  'www', 'mail', 'ftp', 'null', 'undefined',
];
