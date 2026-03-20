import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { createServiceClient } from '@/lib/supabase/server';
import Stripe from 'stripe';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature') || '';

  let event: Stripe.Event;

  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  const supabase = await createServiceClient();

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const metadata = session.metadata || {};
      const paymentType = metadata.type;

      // Update payment record
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('payments') as any)
        .update({
          status: 'succeeded',
          stripe_payment_intent_id: session.payment_intent as string,
        })
        .eq('stripe_checkout_session_id', session.id);

      if (paymentType === 'booking_deposit') {
        const bookingId = metadata.booking_id;
        const depositAmount = parseInt(metadata.deposit_amount || '0', 10);
        const packagePrice = parseInt(metadata.package_price || '0', 10);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase.from('bookings') as any)
          .update({
            status: 'deposit_paid',
            deposit_amount: depositAmount,
            deposit_paid_at: new Date().toISOString(),
            total_amount: packagePrice,
            balance_amount: packagePrice - depositAmount,
          })
          .eq('id', bookingId);
      } else if (paymentType === 'print_order') {
        const orderId = metadata.order_id;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase.from('orders') as any)
          .update({
            status: 'paid',
          })
          .eq('id', orderId);
      }
      break;
    }

    case 'checkout.session.expired': {
      const session = event.data.object as Stripe.Checkout.Session;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('payments') as any)
        .update({ status: 'failed' })
        .eq('stripe_checkout_session_id', session.id);
      break;
    }

    case 'payment_intent.payment_failed': {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('payments') as any)
        .update({ status: 'failed' })
        .eq('stripe_payment_intent_id', paymentIntent.id);
      break;
    }

    case 'charge.refunded': {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId = charge.payment_intent as string;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: payment } = await (supabase.from('payments') as any)
        .select('*')
        .eq('stripe_payment_intent_id', paymentIntentId)
        .single();

      if (payment) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase.from('payments') as any)
          .update({ status: 'refunded' })
          .eq('id', payment.id);

        // Update related record
        if (payment.payment_type === 'print_order' && payment.order_id) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase.from('orders') as any)
            .update({ status: 'refunded' })
            .eq('id', payment.order_id);
        }
      }
      break;
    }

    default:
      // Unhandled event type
      break;
  }

  return NextResponse.json({ received: true });
}
