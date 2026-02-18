import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

// 遅延初期化（ビルド時にエラーを回避）
function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not set');
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

function getSupabase() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

// POST /api/webhooks/stripe - Stripe webhook処理
export async function POST(request: NextRequest) {
  // 環境変数チェック
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: 'Stripe is not configured' },
      { status: 503 }
    );
  }

  const stripe = getStripe();
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentFailed(invoice);
        break;
      }

      default:
        console.log(`Unhandled Stripe event type: ${event.type}`);
    }
  } catch (err) {
    console.error(`Error handling Stripe event ${event.type}:`, err);
    return NextResponse.json(
      { error: 'Webhook handler error' },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(
  session: Stripe.Checkout.Session
): Promise<void> {
  const stripe = getStripe();
  const supabase = getSupabase();
  const userId = session.metadata?.user_id;
  if (!userId) {
    console.error('checkout.session.completed: missing user_id in metadata');
    return;
  }

  if (!session.subscription) {
    console.error('checkout.session.completed: missing subscription');
    return;
  }

  const subscription = await stripe.subscriptions.retrieve(
    session.subscription as string
  );

  const priceId = subscription.items.data[0]?.price.id ?? '';
  const plan = getPlanFromPriceId(priceId);
  const quota = getQuotaForPlan(plan);

  // billing_cycle_anchor から期間を算出
  const periodStart = new Date(subscription.billing_cycle_anchor * 1000).toISOString();
  // 次の請求日はStripe APIから取得 (current_billing_cycle)
  const nextBillingDate = getNextBillingDate(subscription);

  // サブスクリプション情報をupsert
  await supabase.from('subscriptions').upsert(
    {
      user_id: userId,
      plan: plan as Database['public']['Tables']['subscriptions']['Row']['plan'],
      status: 'active',
      stripe_customer_id: session.customer as string,
      stripe_subscription_id: subscription.id,
      stripe_price_id: priceId,
      current_period_start: periodStart,
      current_period_end: nextBillingDate,
      cancel_at_period_end: subscription.cancel_at_period_end,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  // プロフィールのプランとクォータを更新
  await supabase
    .from('profiles')
    .update({
      plan: plan as Database['public']['Tables']['profiles']['Row']['plan'],
      monthly_quota: quota,
    })
    .eq('id', userId);

  console.log(`Subscription activated for user ${userId}: plan=${plan}`);
}

async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription
): Promise<void> {
  const supabase = getSupabase();
  const priceId = subscription.items.data[0]?.price.id ?? '';
  const plan = getPlanFromPriceId(priceId);
  const quota = getQuotaForPlan(plan);
  const status = mapStripeStatus(subscription.status);

  const periodStart = new Date(subscription.billing_cycle_anchor * 1000).toISOString();
  const nextBillingDate = getNextBillingDate(subscription);

  // stripe_subscription_idでユーザーを特定
  const { data: existing } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', subscription.id)
    .single();

  if (!existing) {
    console.error(
      `customer.subscription.updated: no subscription found for ${subscription.id}`
    );
    return;
  }

  const userId = existing.user_id;

  await supabase
    .from('subscriptions')
    .update({
      plan: plan as Database['public']['Tables']['subscriptions']['Row']['plan'],
      status,
      stripe_price_id: priceId,
      current_period_start: periodStart,
      current_period_end: nextBillingDate,
      cancel_at_period_end: subscription.cancel_at_period_end,
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);

  await supabase
    .from('profiles')
    .update({
      plan: plan as Database['public']['Tables']['profiles']['Row']['plan'],
      monthly_quota: quota,
    })
    .eq('id', userId);

  console.log(
    `Subscription updated for user ${userId}: plan=${plan}, status=${status}`
  );
}

async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription
): Promise<void> {
  const supabase = getSupabase();
  const { data: existing } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', subscription.id)
    .single();

  if (!existing) {
    console.error(
      `customer.subscription.deleted: no subscription found for ${subscription.id}`
    );
    return;
  }

  const userId = existing.user_id;

  // サブスクリプションをcanceledに更新
  await supabase
    .from('subscriptions')
    .update({
      status: 'canceled',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);

  // プロフィールをfreeプランに戻す
  await supabase
    .from('profiles')
    .update({
      plan: 'free',
      monthly_quota: getQuotaForPlan('free'),
    })
    .eq('id', userId);

  console.log(`Subscription canceled for user ${userId}`);
}

async function handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
  const supabase = getSupabase();
  // Stripe v20ではinvoice.subscriptionがInvoice型にないため、unknownにキャストして取得
  const subscriptionId = ((invoice as unknown) as Record<string, unknown>).subscription as string | undefined;
  if (!subscriptionId) return;

  const { data: existing } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', subscriptionId)
    .single();

  if (!existing) return;

  const userId = existing.user_id;

  await supabase
    .from('subscriptions')
    .update({
      status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscriptionId);

  console.log(`Payment failed for user ${userId}, subscription ${subscriptionId}`);
}

function getPlanFromPriceId(priceId: string): string {
  const priceMap: Record<string, string> = {
    price_pro_monthly: 'pro',
    price_pro_yearly: 'pro',
    price_business_monthly: 'business',
    price_business_yearly: 'business',
    price_enterprise_monthly: 'enterprise',
    price_enterprise_yearly: 'enterprise',
  };
  return priceMap[priceId] ?? 'free';
}

function getQuotaForPlan(plan: string): number {
  const quotaMap: Record<string, number> = {
    free: 3,
    pro: 30,
    business: 9999,
    enterprise: 9999,
  };
  return quotaMap[plan] ?? 3;
}

function mapStripeStatus(
  stripeStatus: string
): 'active' | 'canceled' | 'past_due' | 'trialing' {
  const statusMap: Record<string, 'active' | 'canceled' | 'past_due' | 'trialing'> = {
    active: 'active',
    canceled: 'canceled',
    past_due: 'past_due',
    trialing: 'trialing',
    unpaid: 'past_due',
    incomplete: 'past_due',
    incomplete_expired: 'canceled',
    paused: 'past_due',
  };
  return statusMap[stripeStatus] ?? 'active';
}

/**
 * Stripe Subscriptionから次の請求日を取得する
 * Stripe API 2026-01-28.clover では current_period_end が廃止されたため
 * billing_cycle_anchor + 1ヶ月 or Stripe APIから取得
 */
function getNextBillingDate(subscription: Stripe.Subscription): string {
  // billing_cycle_anchorから次の請求日を推算（月次の場合）
  const anchorMs = subscription.billing_cycle_anchor * 1000;
  const anchorDate = new Date(anchorMs);
  const now = new Date();

  // anchorが過去の場合、次の同じ日を計算
  while (anchorDate <= now) {
    anchorDate.setMonth(anchorDate.getMonth() + 1);
  }

  return anchorDate.toISOString();
}
