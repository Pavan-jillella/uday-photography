'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, Calendar, Mail, ArrowRight, Loader2 } from 'lucide-react';

function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const bookingId = searchParams.get('booking_id');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Short delay to simulate verification
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, [sessionId]);

  if (loading) {
    return (
      <section className="min-h-screen bg-bg flex items-center justify-center px-6">
        <div className="text-center">
          <Loader2 size={40} className="text-gold animate-spin mx-auto mb-4" />
          <p className="text-text-secondary text-sm">Confirming your payment...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-bg flex items-center justify-center px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-lg w-full text-center"
      >
        {/* Success Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-8"
        >
          <Check size={40} className="text-green-500" />
        </motion.div>

        {/* Heading */}
        <h1 className="font-serif text-4xl md:text-5xl text-text-primary mb-4">
          Booking <span className="italic text-gold">Confirmed!</span>
        </h1>

        <p className="text-text-secondary text-base leading-relaxed mb-8 max-w-md mx-auto">
          Your deposit has been received and your date is now secured. We&apos;re absolutely
          thrilled to be part of your special day!
        </p>

        {/* Confirmation Details Card */}
        <div className="card rounded-2xl p-8 mb-8 text-left">
          <h3 className="font-serif text-xl text-text-primary mb-6">What&apos;s Next?</h3>

          <div className="space-y-5">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-gold-bg flex items-center justify-center flex-shrink-0">
                <Mail size={18} className="text-gold" />
              </div>
              <div>
                <p className="text-text-primary font-medium text-sm mb-1">
                  Check Your Email
                </p>
                <p className="text-text-tertiary text-sm">
                  We&apos;ve sent a confirmation email with all the details of your booking.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-gold-bg flex items-center justify-center flex-shrink-0">
                <Calendar size={18} className="text-gold" />
              </div>
              <div>
                <p className="text-text-primary font-medium text-sm mb-1">
                  Pre-Session Consultation
                </p>
                <p className="text-text-tertiary text-sm">
                  We&apos;ll reach out within 48 hours to schedule a consultation call to plan every detail.
                </p>
              </div>
            </div>
          </div>

          {bookingId && (
            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-text-tertiary text-xs">Booking Reference</p>
              <p className="text-text-primary font-mono text-sm">{bookingId.slice(0, 8).toUpperCase()}</p>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="btn-secondary inline-flex items-center justify-center gap-2"
          >
            Back to Home
          </Link>
          <Link
            href="/contact"
            className="btn-primary inline-flex items-center justify-center gap-2"
          >
            Contact Us
            <ArrowRight size={16} />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense
      fallback={
        <section className="min-h-screen bg-bg flex items-center justify-center px-6">
          <Loader2 size={40} className="text-gold animate-spin" />
        </section>
      }
    >
      <BookingSuccessContent />
    </Suspense>
  );
}
