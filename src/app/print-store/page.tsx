'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShoppingCart,
  Plus,
  Minus,
  X,
  ArrowRight,
  Check,
  CreditCard,
  Loader2,
  Truck,
} from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import SectionHeading from '@/components/SectionHeading';
import { PRINT_PRODUCTS } from '@/lib/constants';

interface CartItem {
  productId: string;
  productName: string;
  size: string;
  price: number;
  quantity: number;
}

interface ShippingAddress {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export default function PrintStorePage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping'>('cart');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US',
  });

  const addToCart = (
    productId: string,
    productName: string,
    size: string,
    price: number
  ) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === productId && item.size === size
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId, productName, size, price, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const removeFromCart = (productId: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size)
      )
    );
  };

  const updateQuantity = (productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 200 ? 0 : 15;
  const tax = Math.round(subtotal * 0.06);
  const total = subtotal + shipping + tax;
  const itemCount = cart.reduce((s, i) => s + i.quantity, 0);

  const handleCheckout = async () => {
    if (!customerInfo.email || !customerInfo.name) {
      setError('Please fill in your contact information.');
      return;
    }

    if (!shippingAddress.line1 || !shippingAddress.city || !shippingAddress.state || !shippingAddress.postalCode) {
      setError('Please fill in your shipping address.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/checkout/print-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          customerEmail: customerInfo.email,
          customerName: customerInfo.name,
          customerPhone: customerInfo.phone,
          shippingAddress,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-bg pt-40 pb-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <ScrollReveal>
            <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-5">
              Fine Art
            </p>
            <h1 className="font-serif text-5xl md:text-7xl text-text-primary mb-4">
              Print <span className="italic text-gold">Store</span>
            </h1>
            <p className="text-text-secondary text-base max-w-md mx-auto leading-relaxed">
              Transform your favorite photographs into museum-quality art that
              will be cherished for generations.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Cart FAB */}
      <button
        onClick={() => setCartOpen(!cartOpen)}
        className="fixed bottom-8 right-8 z-50 w-14 h-14 bg-text-primary text-white rounded-full flex items-center justify-center shadow-lg hover:bg-gold transition-colors duration-300"
      >
        <ShoppingCart size={20} />
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-white text-[10px] rounded-full flex items-center justify-center font-bold">
            {itemCount}
          </span>
        )}
      </button>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {cartOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40"
              onClick={() => {
                setCartOpen(false);
                setCheckoutStep('cart');
              }}
            />
            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 w-full max-w-md h-full z-50 bg-white border-l border-border overflow-auto"
            >
              <div className="p-8">
                {/* Cart Header */}
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-serif text-2xl text-text-primary">
                    {checkoutStep === 'cart' ? 'Your Cart' : 'Checkout'}
                  </h3>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutStep('cart');
                    }}
                    className="w-9 h-9 rounded-full bg-bg-light flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>

                {cart.length === 0 ? (
                  <div className="text-center py-16">
                    <ShoppingCart
                      size={32}
                      className="text-text-tertiary mx-auto mb-4"
                    />
                    <p className="text-text-tertiary text-sm">
                      Your cart is empty
                    </p>
                  </div>
                ) : checkoutStep === 'cart' ? (
                  <>
                    {/* Cart Items */}
                    <div className="space-y-4 mb-8">
                      {cart.map((item) => (
                        <div
                          key={`${item.productId}-${item.size}`}
                          className="flex items-center gap-4 p-4 rounded-xl bg-bg-light"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-text-primary text-sm font-medium truncate">
                              {item.productName}
                            </p>
                            <p className="text-text-tertiary text-xs">
                              {item.size}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.size,
                                  -1
                                )
                              }
                              className="w-7 h-7 rounded-full bg-white border border-border flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-text-primary text-sm w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.size, 1)
                              }
                              className="w-7 h-7 rounded-full bg-white border border-border flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <p className="text-gold text-sm w-16 text-right font-medium">
                            ${(item.price * item.quantity).toLocaleString()}
                          </p>
                          <button
                            onClick={() =>
                              removeFromCart(item.productId, item.size)
                            }
                            className="text-text-tertiary hover:text-red-500 transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Totals */}
                    <div className="border-t border-border pt-5 mb-6 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-text-tertiary">Subtotal</span>
                        <span className="text-text-primary">${subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-tertiary">
                          Shipping {subtotal >= 200 && <span className="text-green-600">(Free!)</span>}
                        </span>
                        <span className="text-text-primary">${shipping.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-text-tertiary">Tax (6%)</span>
                        <span className="text-text-primary">${tax.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-border">
                        <span className="text-text-secondary text-sm font-medium">Total</span>
                        <span className="text-xl font-serif text-text-primary">
                          ${total.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Free shipping notice */}
                    {subtotal < 200 && (
                      <div className="bg-gold-bg rounded-xl p-3 mb-6 flex items-center gap-2">
                        <Truck size={16} className="text-gold flex-shrink-0" />
                        <p className="text-text-secondary text-xs">
                          Add ${(200 - subtotal).toLocaleString()} more for free shipping
                        </p>
                      </div>
                    )}

                    {/* Checkout Button */}
                    <button
                      onClick={() => setCheckoutStep('shipping')}
                      className="btn-primary w-full py-4 text-sm"
                    >
                      Continue to Checkout
                      <ArrowRight size={14} />
                    </button>
                  </>
                ) : (
                  <>
                    {/* Shipping Form */}
                    <div className="space-y-6">
                      {/* Contact Info */}
                      <div>
                        <h4 className="text-text-primary font-medium text-sm mb-3">Contact Information</h4>
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={customerInfo.name}
                            onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                            className="input-apple text-sm"
                          />
                          <input
                            type="email"
                            placeholder="Email"
                            value={customerInfo.email}
                            onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                            className="input-apple text-sm"
                          />
                          <input
                            type="tel"
                            placeholder="Phone (optional)"
                            value={customerInfo.phone}
                            onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                            className="input-apple text-sm"
                          />
                        </div>
                      </div>

                      {/* Shipping Address */}
                      <div>
                        <h4 className="text-text-primary font-medium text-sm mb-3">Shipping Address</h4>
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Street Address"
                            value={shippingAddress.line1}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, line1: e.target.value })}
                            className="input-apple text-sm"
                          />
                          <input
                            type="text"
                            placeholder="Apt, Suite, etc. (optional)"
                            value={shippingAddress.line2}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, line2: e.target.value })}
                            className="input-apple text-sm"
                          />
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              type="text"
                              placeholder="City"
                              value={shippingAddress.city}
                              onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                              className="input-apple text-sm"
                            />
                            <input
                              type="text"
                              placeholder="State"
                              value={shippingAddress.state}
                              onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                              className="input-apple text-sm"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="ZIP Code"
                            value={shippingAddress.postalCode}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                            className="input-apple text-sm"
                          />
                        </div>
                      </div>

                      {/* Order Summary */}
                      <div className="bg-bg-light rounded-xl p-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-text-tertiary">{itemCount} item(s)</span>
                          <span className="text-text-primary">${subtotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-text-tertiary">Shipping</span>
                          <span className="text-text-primary">${shipping.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-text-tertiary">Tax</span>
                          <span className="text-text-primary">${tax.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-border">
                          <span className="text-text-primary font-medium">Total</span>
                          <span className="text-lg font-serif text-gold">${total.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Error */}
                      {error && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                          <p className="text-red-600 text-sm">{error}</p>
                        </div>
                      )}

                      {/* Buttons */}
                      <div className="space-y-3">
                        <button
                          onClick={handleCheckout}
                          disabled={processing}
                          className="btn-primary w-full py-4 text-sm disabled:opacity-50"
                        >
                          {processing ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <CreditCard size={16} />
                              Pay ${total.toLocaleString()}
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => setCheckoutStep('cart')}
                          disabled={processing}
                          className="btn-secondary w-full py-3 text-sm"
                        >
                          Back to Cart
                        </button>
                      </div>

                      <p className="text-text-tertiary text-xs text-center">
                        Secure checkout powered by Stripe
                      </p>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Products Grid */}
      <section className="py-24 px-6 bg-bg-white">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <SectionHeading
              subtitle="Products"
              title="Fine Art Prints & Albums"
              description="Museum-quality prints, handcrafted albums, and wall art that will be cherished for generations."
            />
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PRINT_PRODUCTS.map((product, i) => (
              <ScrollReveal key={product.id} delay={i * 0.1}>
                <div className="card overflow-hidden">
                  {/* Product Image */}
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-700 hover:scale-105"
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="p-8">
                    <h3 className="font-serif text-2xl text-text-primary mb-2">
                      {product.name}
                    </h3>
                    <p className="text-text-secondary text-sm leading-relaxed mb-6">
                      {product.description}
                    </p>

                    {/* Sizes */}
                    <div className="space-y-2">
                      {product.sizes.map((size) => (
                        <div
                          key={size.size}
                          className="flex items-center justify-between p-4 rounded-xl bg-bg-light hover:bg-bg transition-colors"
                        >
                          <span className="text-text-secondary text-sm">
                            {size.size}
                          </span>
                          <div className="flex items-center gap-4">
                            <span className="text-text-primary text-sm font-medium">
                              ${size.price}
                            </span>
                            <button
                              onClick={() =>
                                addToCart(
                                  product.id,
                                  product.name,
                                  size.size,
                                  size.price
                                )
                              }
                              className="px-4 py-2 rounded-full text-xs font-medium bg-text-primary text-white hover:bg-gold transition-colors duration-300"
                            >
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="bg-bg py-24 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <SectionHeading
              subtitle="Quality"
              title="Crafted with Care"
              description="Every print is produced using archival-quality materials and meticulous attention to detail."
            />
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Archival Materials',
                description:
                  'All prints use acid-free, museum-grade paper and inks rated to last 100+ years without fading.',
              },
              {
                title: 'Color Calibrated',
                description:
                  'Each print is individually color-calibrated to ensure perfect tonal accuracy and rich detail.',
              },
              {
                title: 'Hand Inspected',
                description:
                  'Every order is hand-inspected for quality before being carefully packaged and shipped.',
              },
            ].map((item, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className="card p-8 h-full">
                  <div className="w-10 h-10 rounded-full bg-gold-bg flex items-center justify-center mb-5">
                    <Check size={18} className="text-gold" />
                  </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-3">
                    {item.title}
                  </h3>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-bg-light py-24 px-6">
        <ScrollReveal>
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl text-text-primary mb-4">
              Custom Orders <span className="italic text-gold">Welcome</span>
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed max-w-lg mx-auto mb-8">
              Looking for a custom size, special framing, or a large-format
              installation? We&apos;d love to help bring your vision to life.
            </p>
            <Link
              href="/contact"
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              Get in Touch
              <ArrowRight size={14} />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
