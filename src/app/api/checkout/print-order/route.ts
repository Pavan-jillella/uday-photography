import { NextRequest, NextResponse } from 'next/server';
import { getStripe, formatAmountForStripe } from '@/lib/stripe';
import { createServiceClient } from '@/lib/supabase/server';

interface CartItem {
  productId: string;
  productName: string;
  size: string;
  price: number;
  quantity: number;
}

interface ShippingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      items,
      customerEmail,
      customerName,
      customerPhone,
      shippingAddress,
    }: {
      items: CartItem[];
      customerEmail: string;
      customerName: string;
      customerPhone: string;
      shippingAddress: ShippingAddress;
    } = body;

    if (!items?.length || !customerEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 200 ? 0 : 15; // Free shipping over $200
    const taxRate = 0.06; // 6% tax
    const tax = Math.round(subtotal * taxRate);
    const total = subtotal + shipping + tax;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    // Create order first
    const supabase = await createServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: order, error: orderError } = await (supabase.from('orders') as any)
      .insert({
        customer_email: customerEmail,
        customer_name: customerName,
        customer_phone: customerPhone,
        shipping_address: {
          line1: shippingAddress.line1,
          line2: shippingAddress.line2 || '',
          city: shippingAddress.city,
          state: shippingAddress.state,
          postal_code: shippingAddress.postalCode,
          country: shippingAddress.country || 'US',
        },
        subtotal: formatAmountForStripe(subtotal),
        shipping: formatAmountForStripe(shipping),
        tax: formatAmountForStripe(tax),
        total: formatAmountForStripe(total),
        status: 'pending',
      })
      .select()
      .single();

    if (orderError || !order) {
      console.error('Order creation error:', orderError);
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      );
    }

    // Create order items
    const orderItems = items.map((item) => ({
      order_id: order.id,
      product_name: item.productName,
      variant_size: item.size,
      quantity: item.quantity,
      unit_price: formatAmountForStripe(item.price),
      total_price: formatAmountForStripe(item.price * item.quantity),
    }));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('order_items') as any).insert(orderItems);

    // Create Stripe line items
    const lineItems = items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: `${item.productName} - ${item.size}`,
        },
        unit_amount: formatAmountForStripe(item.price),
      },
      quantity: item.quantity,
    }));

    // Add shipping if applicable
    if (shipping > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Shipping',
          },
          unit_amount: formatAmountForStripe(shipping),
        },
        quantity: 1,
      });
    }

    // Create Stripe Checkout Session
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: customerEmail,
      client_reference_id: order.id,
      line_items: lineItems,
      automatic_tax: { enabled: false }, // We calculate tax ourselves
      metadata: {
        type: 'print_order',
        order_id: order.id,
        order_number: order.order_number,
      },
      shipping_address_collection: {
        allowed_countries: ['US'],
      },
      success_url: `${siteUrl}/order/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`,
      cancel_url: `${siteUrl}/print-store?cancelled=true`,
    });

    // Create payment record
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('payments') as any).insert({
      stripe_checkout_session_id: session.id,
      amount: formatAmountForStripe(total),
      currency: 'usd',
      status: 'pending',
      payment_type: 'print_order',
      order_id: order.id,
      customer_email: customerEmail,
      customer_name: customerName,
      metadata: {
        order_number: order.order_number,
        item_count: items.reduce((s, i) => s + i.quantity, 0),
      },
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
      orderId: order.id,
      orderNumber: order.order_number,
    });
  } catch (error) {
    console.error('Print order checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
