// ═══════════════════════════════════════════════════════════
// Sociofy — Billing Service
// Backend Flow §14: Payment Processing Pipeline
// ═══════════════════════════════════════════════════════════

import { api } from './client';
import type {
  CheckoutRequest, CheckoutResponse, BillingStatusResponse, PlanTier,
} from './types';

const USE_MOCK = !import.meta.env.VITE_API_URL;

function mockDelay(ms = 800): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Payment Provider Detection ────────────────────────────

export function detectPaymentProvider(): 'stripe' | 'razorpay' {
  // In production: detect via billing country / IP geolocation
  // For now, use locale-based heuristic
  try {
    const locale = navigator.language || 'en-US';
    if (locale.includes('IN') || locale === 'hi') return 'razorpay';
  } catch { /* fallback */ }
  return 'stripe';
}

// ─── Billing Service ───────────────────────────────────────

export const billingService = {

  // ── Create Checkout Session ───────────────────────────
  async createCheckout(data: CheckoutRequest): Promise<CheckoutResponse> {
    if (USE_MOCK) {
      await mockDelay(1000);
      if (data.provider === 'razorpay') {
        return {
          order_id: `order_mock_${Date.now()}`,
          amount: data.plan === 'pro' ? 124900 : 49900,
          currency: 'INR',
          key_id: 'rzp_test_mock',
        };
      }
      return {
        checkout_url: `https://checkout.stripe.com/c/pay/mock_session_${Date.now()}`,
      };
    }
    return api.post<CheckoutResponse>('/billing/checkout', data);
  },

  // ── Get Billing Status ────────────────────────────────
  async getBillingStatus(): Promise<BillingStatusResponse> {
    if (USE_MOCK) {
      await mockDelay(400);
      const mockPlan = (localStorage.getItem('sociofy_mock_plan') || 'pro') as PlanTier;
      return {
        plan_tier: mockPlan,
        provider: mockPlan !== 'free' ? 'stripe' : null,
        subscription_id: mockPlan !== 'free' ? 'sub_mock_001' : null,
        current_period_end: mockPlan !== 'free'
          ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          : null,
        cancel_at_period_end: false,
      };
    }
    return api.get<BillingStatusResponse>('/billing/status');
  },

  // ── Cancel Subscription ───────────────────────────────
  async cancelSubscription(): Promise<{ message: string; ends_at: string }> {
    if (USE_MOCK) {
      await mockDelay(1000);
      const endsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      return {
        message: 'Subscription cancelled. You\'ll retain Pro access until the end of your billing period.',
        ends_at: endsAt,
      };
    }
    return api.post('/billing/cancel');
  },

  // ── Simulate Plan Upgrade (mock only) ─────────────────
  async mockUpgrade(plan: PlanTier): Promise<void> {
    if (USE_MOCK) {
      await mockDelay(1500);
      localStorage.setItem('sociofy_mock_plan', plan);
      const user = JSON.parse(localStorage.getItem('sociofy_user') || '{}');
      user.plan_tier = plan;
      localStorage.setItem('sociofy_user', JSON.stringify(user));
    }
  },
};
