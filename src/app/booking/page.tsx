'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Calendar,
  DollarSign,
  FileText,
  Check,
  ArrowLeft,
  ArrowRight,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Loader2,
} from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import { SERVICES, PACKAGES } from '@/lib/constants';
import { submitBooking } from '@/lib/actions';

/* Step definitions */
const STEPS = [
  { label: 'Service', icon: Camera },
  { label: 'Date', icon: Calendar },
  { label: 'Package', icon: DollarSign },
  { label: 'Details', icon: FileText },
  { label: 'Confirm', icon: Check },
];

const TIME_SLOTS = [
  'Morning (8 - 11 am)',
  'Midday (11 am - 2 pm)',
  'Afternoon (2 - 5 pm)',
  'Golden Hour (5 - 7 pm)',
];

/* Transition variants */
const stepVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 60 : -60 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -60 : 60 }),
};

export default function BookingPage() {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [formData, setFormData] = useState({
    service: '',
    date: '',
    timeSlot: '',
    package: '',
    name: '',
    email: '',
    phone: '',
    eventLocation: '',
    budget: '',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = (field: string, value: string) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const nextStep = () => {
    setDirection(1);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const prevStep = () => {
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 0));
  };

  /* Packages that match the selected service */
  const selectedPackages = PACKAGES.filter((p) =>
    p.service.toLowerCase().includes(formData.service.toLowerCase()),
  );

  /* Find selected package for confirmation */
  const selectedPkg = PACKAGES.find((p) => p.name === formData.package);

  const handlePayDeposit = async () => {
    if (!selectedPkg) return;

    setSubmitting(true);
    setError(null);

    try {
      // First create the booking in the database
      const bookingResult = await submitBooking({
        service: formData.service,
        date: formData.date,
        timeSlot: formData.timeSlot,
        package: formData.package,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        eventLocation: formData.eventLocation,
        budget: formData.budget,
        notes: formData.notes,
      });

      if (!bookingResult.success || !bookingResult.bookingId) {
        throw new Error('Failed to create booking');
      }

      // Create Stripe checkout session
      const response = await fetch('/api/checkout/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: bookingResult.bookingId,
          service: formData.service,
          packageName: formData.package,
          packagePrice: selectedPkg.price,
          customerEmail: formData.email,
          customerName: formData.name,
          date: formData.date,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-bg pt-40 pb-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <ScrollReveal>
            <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-5">
              Book a Session
            </p>
            <h1 className="font-serif text-5xl md:text-7xl text-text-primary mb-4">
              Let&rsquo;s Create <span className="italic text-gold">Magic</span>
            </h1>
            <p className="text-text-secondary text-base max-w-lg mx-auto leading-relaxed">
              Tell us about your vision and we&rsquo;ll craft an experience
              tailored just for you.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="py-16 px-6 bg-bg">
        <div className="max-w-4xl mx-auto">
          {/* Progress Bar */}
          <ScrollReveal>
            <div className="flex items-center justify-between mb-16">
              {STEPS.map((s, i) => {
                const isComplete = i < step;
                const isActive = i === step;

                return (
                  <div key={i} className="flex items-center flex-1 last:flex-none">
                    {/* Step circle */}
                    <div className="flex flex-col items-center relative z-10 min-w-[40px]">
                      <div
                        className={`
                          w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500
                          ${
                            isComplete
                              ? 'bg-gold text-white'
                              : isActive
                                ? 'bg-text-primary text-white'
                                : 'bg-bg-light text-text-tertiary'
                          }
                        `}
                      >
                        {isComplete ? <Check size={16} /> : <s.icon size={16} />}
                      </div>
                      <span
                        className={`text-[10px] tracking-[0.1em] uppercase mt-2.5 hidden sm:block font-medium text-center whitespace-nowrap ${
                          isComplete
                            ? 'text-gold'
                            : isActive
                              ? 'text-text-primary'
                              : 'text-text-tertiary'
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>

                    {/* Connector line */}
                    {i < STEPS.length - 1 && (
                      <div className="flex-1 h-[2px] mx-2 sm:mx-3 relative hidden sm:block">
                        <div className="absolute inset-0 bg-border rounded-full" />
                        <motion.div
                          className="absolute inset-y-0 left-0 bg-gold rounded-full"
                          initial={false}
                          animate={{ width: isComplete ? '100%' : '0%' }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Step Content */}
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Step 0 - Service Selection */}
              {step === 0 && (
                <div>
                  <StepHeader
                    title="Select Your Service"
                    description="What type of photography session are you looking for?"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {SERVICES.map((service) => {
                      const isSelected = formData.service === service.title;
                      return (
                        <button
                          key={service.id}
                          onClick={() => updateField('service', service.title)}
                          className={`
                            group relative h-56 overflow-hidden rounded-xl text-left transition-all duration-300
                            ${isSelected ? 'ring-2 ring-gold' : 'ring-1 ring-border hover:ring-gold/30'}
                          `}
                        >
                          <Image
                            src={service.image}
                            alt={service.title}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                          <div className="absolute bottom-0 left-0 right-0 p-5">
                            <span className="text-[11px] text-gold tracking-wider uppercase font-medium">
                              From ${service.startingPrice.toLocaleString()}
                            </span>
                            <h3 className="text-base text-white font-semibold mt-1">
                              {service.title}
                            </h3>
                          </div>
                          {isSelected && (
                            <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-gold flex items-center justify-center">
                              <Check size={14} className="text-white" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 1 - Date & Time */}
              {step === 1 && (
                <div>
                  <StepHeader
                    title="Choose Your Date"
                    description="Select your preferred date and time slot."
                  />
                  <div className="space-y-8">
                    {/* Date input */}
                    <div>
                      <label className="text-text-secondary text-sm mb-3 flex items-center gap-2">
                        <Calendar size={14} className="text-gold" />
                        Event Date
                      </label>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) => updateField('date', e.target.value)}
                        className="input-apple"
                      />
                    </div>

                    {/* Time slots */}
                    <div>
                      <label className="text-text-secondary text-sm mb-3 block">
                        Preferred Time
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {TIME_SLOTS.map((slot) => {
                          const isActive = formData.timeSlot === slot;
                          return (
                            <button
                              key={slot}
                              onClick={() => updateField('timeSlot', slot)}
                              className={`
                                px-4 py-3.5 rounded-full text-xs tracking-wide font-medium transition-all duration-300
                                ${
                                  isActive
                                    ? 'bg-text-primary text-white'
                                    : 'bg-bg-light text-text-tertiary hover:text-text-primary'
                                }
                              `}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2 - Package Selection */}
              {step === 2 && (
                <div>
                  <StepHeader
                    title="Select Your Package"
                    description="Choose the package that best fits your needs."
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {(selectedPackages.length > 0
                      ? selectedPackages
                      : PACKAGES.slice(0, 3)
                    ).map((pkg) => {
                      const isSelected = formData.package === pkg.name;
                      return (
                        <button
                          key={pkg.name}
                          onClick={() => updateField('package', pkg.name)}
                          className={`
                            card relative p-6 text-left transition-all duration-300
                            ${isSelected ? 'ring-2 ring-gold border-transparent' : ''}
                          `}
                        >
                          {/* Popular badge */}
                          {pkg.popular && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gold-bg text-gold text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full whitespace-nowrap border border-gold/20">
                              Most Popular
                            </div>
                          )}

                          {/* Selected check */}
                          {isSelected && (
                            <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-gold flex items-center justify-center">
                              <Check size={12} className="text-white" />
                            </div>
                          )}

                          <div className="mb-5">
                            <h3 className="text-lg font-semibold text-text-primary mb-1">
                              {pkg.name}
                            </h3>
                            <p className="font-serif text-3xl text-gold">
                              ${pkg.price.toLocaleString()}
                            </p>
                          </div>

                          <ul className="space-y-2.5">
                            {pkg.features.map((f, j) => (
                              <li
                                key={j}
                                className="flex items-start gap-2.5 text-text-secondary text-sm"
                              >
                                <Check
                                  size={13}
                                  className="text-gold mt-0.5 flex-shrink-0"
                                />
                                {f}
                              </li>
                            ))}
                          </ul>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3 - Contact Details */}
              {step === 3 && (
                <div>
                  <StepHeader
                    title="Your Details"
                    description="Tell us about yourself and your event."
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Name */}
                    <div>
                      <label className="text-text-secondary text-sm mb-2 flex items-center gap-2">
                        <User size={14} className="text-gold" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="John & Jane Doe"
                        value={formData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        className="input-apple"
                      />
                    </div>
                    {/* Email */}
                    <div>
                      <label className="text-text-secondary text-sm mb-2 flex items-center gap-2">
                        <Mail size={14} className="text-gold" />
                        Email
                      </label>
                      <input
                        type="email"
                        placeholder="hello@example.com"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        className="input-apple"
                      />
                    </div>
                    {/* Phone */}
                    <div>
                      <label className="text-text-secondary text-sm mb-2 flex items-center gap-2">
                        <Phone size={14} className="text-gold" />
                        Phone
                      </label>
                      <input
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        value={formData.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        className="input-apple"
                      />
                    </div>
                    {/* Location */}
                    <div>
                      <label className="text-text-secondary text-sm mb-2 flex items-center gap-2">
                        <MapPin size={14} className="text-gold" />
                        Event Location
                      </label>
                      <input
                        type="text"
                        placeholder="Richmond, Virginia"
                        value={formData.eventLocation}
                        onChange={(e) => updateField('eventLocation', e.target.value)}
                        className="input-apple"
                      />
                    </div>

                    {/* Budget - full width */}
                    <div className="md:col-span-2">
                      <label className="text-text-secondary text-sm mb-2 flex items-center gap-2">
                        <DollarSign size={14} className="text-gold" />
                        Budget Range
                      </label>
                      <select
                        value={formData.budget}
                        onChange={(e) => updateField('budget', e.target.value)}
                        className="input-apple appearance-none"
                      >
                        <option value="">Select budget</option>
                        <option value="$500 - $1,000">$500 - $1,000</option>
                        <option value="$1,000 - $2,500">$1,000 - $2,500</option>
                        <option value="$2,500 - $5,000">$2,500 - $5,000</option>
                        <option value="$5,000 - $10,000">$5,000 - $10,000</option>
                        <option value="$10,000+">$10,000+</option>
                      </select>
                    </div>

                    {/* Notes - full width */}
                    <div className="md:col-span-2">
                      <label className="text-text-secondary text-sm mb-2 flex items-center gap-2">
                        <FileText size={14} className="text-gold" />
                        Additional Notes
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => updateField('notes', e.target.value)}
                        placeholder="Tell us about your vision, special requests, or any details we should know..."
                        rows={4}
                        className="input-apple resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4 - Confirmation */}
              {step === 4 && (
                <div>
                  <div className="text-center mb-10">
                    <div className="w-14 h-14 rounded-full bg-gold-bg flex items-center justify-center mx-auto mb-5">
                      <Check size={24} className="text-gold" />
                    </div>
                    <h2 className="font-serif text-3xl md:text-4xl text-text-primary mb-2">
                      Review & <span className="italic text-gold">Confirm</span>
                    </h2>
                    <p className="text-text-secondary text-sm">
                      Please review your booking details below.
                    </p>
                  </div>

                  {/* Summary card */}
                  <div className="card rounded-2xl p-8 md:p-10 mb-8">
                    <div className="space-y-0 divide-y divide-border">
                      {[
                        { label: 'Service', value: formData.service, icon: Camera },
                        { label: 'Date', value: formData.date, icon: Calendar },
                        { label: 'Time Slot', value: formData.timeSlot, icon: Calendar },
                        { label: 'Package', value: formData.package, icon: DollarSign },
                        { label: 'Name', value: formData.name, icon: User },
                        { label: 'Email', value: formData.email, icon: Mail },
                        { label: 'Phone', value: formData.phone, icon: Phone },
                        { label: 'Location', value: formData.eventLocation, icon: MapPin },
                        { label: 'Budget', value: formData.budget, icon: DollarSign },
                      ]
                        .filter((item) => item.value)
                        .map((item) => {
                          const Icon = item.icon;
                          return (
                            <div
                              key={item.label}
                              className="flex items-center justify-between py-4"
                            >
                              <span className="flex items-center gap-2.5 text-text-tertiary text-sm">
                                <Icon size={14} className="text-gold" />
                                {item.label}
                              </span>
                              <span className="text-text-primary text-sm font-medium">
                                {item.value}
                              </span>
                            </div>
                          );
                        })}

                      {formData.notes && (
                        <div className="py-4">
                          <span className="flex items-center gap-2.5 text-text-tertiary text-sm mb-2">
                            <FileText size={14} className="text-gold" />
                            Notes
                          </span>
                          <p className="text-text-secondary text-sm leading-relaxed pl-6">
                            {formData.notes}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Package price highlight */}
                    {selectedPkg && (
                      <div className="mt-6 pt-6 border-t border-border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-text-tertiary text-sm">Package Total</span>
                          <span className="font-serif text-3xl text-gold">
                            ${selectedPkg.price.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-text-tertiary text-sm">Deposit Due Today (20%)</span>
                          <span className="font-semibold text-lg text-text-primary">
                            ${Math.round(selectedPkg.price * 0.2).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Error message */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                      <p className="text-red-600 text-sm">{error}</p>
                    </div>
                  )}

                  {/* Payment info */}
                  <div className="bg-gold-bg rounded-xl p-5 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CreditCard size={14} className="text-gold" />
                    </div>
                    <div>
                      <p className="text-text-primary font-medium text-sm mb-1">
                        Secure Payment via Stripe
                      </p>
                      <p className="text-text-secondary text-sm leading-relaxed">
                        You&apos;ll be redirected to Stripe&apos;s secure payment page to complete your deposit.
                        The remaining balance will be due before your event.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-14">
            {step > 0 ? (
              <button
                onClick={prevStep}
                disabled={submitting}
                className="btn-secondary inline-flex items-center gap-2 disabled:opacity-50"
              >
                <ArrowLeft size={16} />
                Back
              </button>
            ) : (
              <Link
                href="/"
                className="btn-secondary inline-flex items-center gap-2"
              >
                <ArrowLeft size={16} />
                Home
              </Link>
            )}

            {step < STEPS.length - 1 ? (
              <button
                onClick={nextStep}
                className="btn-primary inline-flex items-center gap-2"
              >
                Continue
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handlePayDeposit}
                disabled={submitting || !selectedPkg}
                className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard size={16} />
                    Pay Deposit & Confirm
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

/* Sub-components */

function StepHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-8">
      <h2 className="font-serif text-2xl md:text-3xl text-text-primary mb-2">
        {title}
      </h2>
      <p className="text-text-secondary text-sm">{description}</p>
    </div>
  );
}
