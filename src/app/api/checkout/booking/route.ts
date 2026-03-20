import { NextRequest, NextResponse } from 'next/server';
import { getStripe, calculateDeposit, formatAmountForStripe } from '@/lib/stripe';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      bookingId,
      service,
      packageName,
      packagePrice,
      customerEmail,
      customerName,
      date,
    } = body;

    if (!bookingId || !packagePrice || !customerEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const depositAmount = calculateDeposit(packagePrice);
    const depositCents = formatAmountForStripe(depositAmount);

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    // Create Stripe Checkout Session
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: customerEmail,
      client_reference_id: bookingId,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${service} - ${packageName} (20% Deposit)`,
              description: `Booking deposit for ${date}. Balance of $${(packagePrice - depositAmount).toLocaleString()} due before event.`,
            },
            unit_amount: depositCents,
          },
          quantity: 1,
        },
      ],
      metadata: {
        type: 'booking_deposit',
        booking_id: bookingId,
        package_price: packagePrice.toString(),
        deposit_amount: depositAmount.toString(),
        customer_name: customerName,
      },
      success_url: `${siteUrl}/booking/success?session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
      cancel_url: `${siteUrl}/booking?cancelled=true`,
    });

    // Create payment record
    const supabase = await createServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('payments') as any).insert({
      stripe_checkout_session_id: session.id,
      amount: depositCents,
      currency: 'usd',
      status: 'pending',
      payment_type: 'booking_deposit',
      booking_id: bookingId,
      customer_email: customerEmail,
      customer_name: customerName,
      metadata: {
        service,
        package_name: packageName,
        date,
      },
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
