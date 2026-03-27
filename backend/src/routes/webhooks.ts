// ═══════════════════════════════════════════════════════════
// Webhook Route
// POST /api/webhooks/stripe → Stripe subscription events
// ═══════════════════════════════════════════════════════════

import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { supabase } from '../lib/supabase';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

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

  const session = event.data.object as Stripe.Checkout.Session;
  const subscription = event.data.object as Stripe.Subscription;

  switch (event.type) {
    case 'checkout.session.completed': {
      const { userId, plan } = session.metadata || {};
      if (userId && plan) {
        await supabase.from('users').update({
          plan_tier: plan,
          stripe_subscription_id: session.subscription as string,
          subscription_ends_at: null,
        }).eq('id', userId);
        console.log(`[webhook] User ${userId} upgraded to ${plan}`);
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const customerId = subscription.customer as string;
      await supabase.from('users').update({
        plan_tier: 'free',
        stripe_subscription_id: null,
        subscription_ends_at: new Date((subscription as any).canceled_at * 1000).toISOString(),
      }).eq('stripe_customer_id', customerId);
      console.log('[webhook] Subscription cancelled for customer:', customerId);
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      // Notify user via notifications table
      const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('stripe_customer_id', invoice.customer)
        .single();

      if (user) {
        await supabase.from('notifications').insert({
          user_id: user.id,
          type: 'payment_failed',
          title: 'Payment Failed',
          body: 'Your subscription payment failed. Please update your billing details.',
        });
      }
      break;
    }

    default:
      console.log('[webhook] Unhandled event:', event.type);
  }

  res.json({ received: true });
});

export default router;
