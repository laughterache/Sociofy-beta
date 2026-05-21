// ═══════════════════════════════════════════════════════════
// Webhook Route
// POST /api/webhooks/stripe → Stripe subscription events
// ═══════════════════════════════════════════════════════════

import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { supabase } from '../lib/supabase';
import { redis } from '../lib/redis';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// ─── Redis-backed Idempotency ─────────────────────────────
// Events are tracked in Redis with a 24-hour TTL to prevent
// duplicate processing across server restarts.
const WEBHOOK_IDEMPOTENCY_TTL_SECONDS = 24 * 60 * 60; // 24 hours

async function isEventProcessed(eventId: string): Promise<boolean> {
  const key = `webhook:stripe:${eventId}`;
  const exists = await redis.exists(key);
  return exists === 1;
}

async function markEventProcessed(eventId: string): Promise<void> {
  const key = `webhook:stripe:${eventId}`;
  await redis.setex(key, WEBHOOK_IDEMPOTENCY_TTL_SECONDS, '1');
}

router.post('/stripe', async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body as Buffer, sig!, webhookSecret);
  } catch (err) {
    console.error('[webhook] Stripe signature verification failed:', err);
    res.status(400).json({ error: 'invalid_signature' });
    return;
  }

  // ─── Idempotency: skip already-processed events ─────────
  const alreadyProcessed = await isEventProcessed(event.id);
  if (alreadyProcessed) {
    console.log(`[webhook] Duplicate event skipped: ${event.id}`);
    res.json({ received: true, duplicate: true });
    return;
  }

  await markEventProcessed(event.id);

  // ─── Handle Events ───────────────────────────────────────

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      try {
        const { userId, plan } = session.metadata || {};
        if (!userId || !plan) {
          console.warn('[webhook] checkout.session.completed missing metadata:', session.id);
          break;
        }
        const { error } = await supabase.from('users').update({
          plan_tier: plan,
          stripe_subscription_id: session.subscription as string,
          subscription_ends_at: null,
        }).eq('id', userId);
        if (error) throw error;
        console.log(`[webhook] User ${userId} upgraded to ${plan}`);
      } catch (err) {
        console.error('[webhook] checkout.session.completed handler failed:', err);
        res.status(500).json({ error: 'handler_failed' });
        return;
      }
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      try {
        const customerId = subscription.customer as string;
        const periodEnd = new Date(((subscription as any).current_period_end as number) * 1000).toISOString();
        const { error } = await supabase.from('users').update({
          subscription_ends_at: periodEnd,
        }).eq('stripe_customer_id', customerId);
        if (error) throw error;
      } catch (err) {
        console.error('[webhook] customer.subscription.updated handler failed:', err);
        res.status(500).json({ error: 'handler_failed' });
        return;
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      try {
        const customerId = subscription.customer as string;
        const canceledAt = (subscription as any).canceled_at;
        const { error } = await supabase.from('users').update({
          plan_tier: 'free',
          stripe_subscription_id: null,
          subscription_ends_at: canceledAt ? new Date(canceledAt * 1000).toISOString() : null,
        }).eq('stripe_customer_id', customerId);
        if (error) throw error;
        console.log('[webhook] Subscription cancelled for customer:', customerId);
      } catch (err) {
        console.error('[webhook] customer.subscription.deleted handler failed:', err);
        res.status(500).json({ error: 'handler_failed' });
        return;
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      try {
        const { data: user } = await supabase
          .from('users')
          .select('id')
          .eq('stripe_customer_id', invoice.customer)
          .single();

        if (user) {
          const { error } = await supabase.from('notifications').insert({
            user_id: user.id,
            type: 'payment_failed',
            title: 'Payment Failed',
            body: 'Your subscription payment failed. Please update your billing details.',
          });
          if (error) throw error;
        }
      } catch (err) {
        console.error('[webhook] invoice.payment_failed handler failed:', err);
        res.status(500).json({ error: 'handler_failed' });
        return;
      }
      break;
    }

    default:
      console.log('[webhook] Unhandled event:', event.type);
  }

  res.json({ received: true });
});

export default router;
