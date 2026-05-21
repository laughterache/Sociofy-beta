// ═══════════════════════════════════════════════════════════
// Billing Route
// POST /api/billing/checkout    → create Stripe checkout session
// POST /api/billing/cancel      → cancel subscription
// GET  /api/billing/status      → current plan info
// ═══════════════════════════════════════════════════════════

import { Router } from 'express';
import Stripe from 'stripe';
import { supabase } from '../lib/supabase';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const PLAN_PRICE_IDS: Record<string, string> = {
  plus: process.env.STRIPE_PRICE_PLUS || 'price_plus_placeholder',
  pro:  process.env.STRIPE_PRICE_PRO  || 'price_pro_placeholder',
};

// ─── Create Checkout Session ──────────────────────────────
router.post('/checkout', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { plan } = req.body as { plan: 'plus' | 'pro' };
    const priceId = PLAN_PRICE_IDS[plan];
    if (!priceId) {
      res.status(400).json({ error: 'bad_request', message: 'Invalid plan tier' });
      return;
    }

    // Get or create Stripe customer
    const { data: user } = await supabase
      .from('users')
      .select('email, stripe_customer_id')
      .eq('id', req.userId)
      .maybeSingle();

    let customerId = user?.stripe_customer_id;
    if (!customerId) {
      // 1. Fetch email from auth since DB row might not exist
      const { data: { user: authUser } } = await supabase.auth.admin.getUserById(req.userId!);
      
      const customer = await stripe.customers.create({ email: authUser?.email || user?.email });
      customerId = customer.id;
      await supabase.from('users').update({ stripe_customer_id: customerId }).eq('id', req.userId);
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.FRONTEND_URL}/dashboard?upgraded=true`,
      cancel_url: `${process.env.FRONTEND_URL}/dashboard/settings`,
      metadata: { userId: req.userId!, plan },
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('[billing/checkout]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to create checkout session' });
  }
});

// ─── Cancel Subscription ──────────────────────────────────
router.post('/cancel', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('stripe_subscription_id')
      .eq('id', req.userId)
      .maybeSingle();

    if (!user?.stripe_subscription_id) {
      res.status(404).json({ error: 'not_found', message: 'No active subscription found' });
      return;
    }

    await stripe.subscriptions.cancel(user.stripe_subscription_id);
    await supabase.from('users').update({ plan_tier: 'free', stripe_subscription_id: null }).eq('id', req.userId);

    res.json({ message: 'Subscription cancelled' });
  } catch (err) {
    console.error('[billing/cancel]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to cancel subscription' });
  }
});

// ─── Billing Status ───────────────────────────────────────
router.get('/status', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('plan_tier, subscription_ends_at, stripe_customer_id, stripe_subscription_id')
      .eq('id', req.userId)
      .maybeSingle();

    if (error) throw error;
    
    if (!user) {
      res.json({
        plan_tier: 'free',
        provider: null,
        subscription_id: null,
        current_period_end: null,
        cancel_at_period_end: false
      });
      return;
    }

    // Fetch live cancel_at_period_end from Stripe if subscription exists
    let cancelAtPeriodEnd = false;
    if (user.stripe_subscription_id) {
      try {
        const sub = await stripe.subscriptions.retrieve(user.stripe_subscription_id);
        cancelAtPeriodEnd = sub.cancel_at_period_end;
      } catch (stripeErr) {
        console.warn('[billing/status] Could not fetch Stripe subscription:', stripeErr);
      }
    }

    res.json({
      plan_tier: user.plan_tier || 'free',
      provider: user.stripe_customer_id ? 'stripe' : null,
      subscription_id: user.stripe_subscription_id || null,
      current_period_end: user.subscription_ends_at || null,
      cancel_at_period_end: cancelAtPeriodEnd,
    });
  } catch (err) {
    console.error('[billing/status]', err);
    res.status(500).json({ error: 'internal_server_error', message: 'Failed to get billing status' });
  }
});

export default router;
