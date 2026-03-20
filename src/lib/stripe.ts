import Stripe from 'stripe';

// Lazy-initialized Stripe instance to avoid build-time errors
let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }
    _stripe = new Stripe(secretKey, {
      typescript: true,
    });
  }
  return _stripe;
}

// Helper to format amounts for display
export function formatAmountForDisplay(amount: number, currency: string = 'usd'): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 0,
  });
  return formatter.format(amount / 100);
}

// Helper to format amounts for Stripe (dollars to cents)
export function formatAmountForStripe(amount: number): number {
  return Math.round(amount * 100);
}

// Calculate deposit (20%)
export function calculateDeposit(totalPrice: number): number {
  return Math.round(totalPrice * 0.2);
}

// Calculate balance after deposit
export function calculateBalance(totalPrice: number): number {
  return totalPrice - calculateDeposit(totalPrice);
}
