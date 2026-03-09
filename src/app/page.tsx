'use client';

import { useRef, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import SectionHeading from '@/components/SectionHeading';
import Lightbox from '@/components/Lightbox';
import {
  SITE_CONFIG,
  SERVICES,
  TESTIMONIALS,
  PORTFOLIO_IMAGES,
  INSTAGRAM_FEED,
} from '@/lib/constants';

/* ═══════════════════════════════════════════════
   1. HERO — Full-screen cinematic opening
   ═══════════════════════════════════════════════ */
function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 150]);

  return (
    <section ref={heroRef} className="relative h-[100dvh] overflow-hidden bg-bg-black">
      {/* Background image with parallax + scale */}
      <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1519741497674-611481863552?w=1920&q=90"
          alt="Cinematic wedding photography"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
      </motion.div>

      {/* Centered content */}
      <motion.div
        style={{ opacity: contentOpacity, y: contentY }}
        className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6"
      >
        {/* Small label */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-[13px] tracking-[0.5em] uppercase text-white/60 mb-8"
        >
          UDAY
        </motion.p>

        {/* Main heading */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-5xl md:text-7xl lg:text-8xl text-white leading-[1.05] tracking-tight max-w-4xl mb-6"
        >
          Capturing Timeless Moments
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="text-white/50 text-lg max-w-lg mb-10 leading-relaxed"
        >
          Every frame tells a story. We find the soul in every moment and make it eternal.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.8 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link href="/portfolio" className="btn-primary-light px-8 py-4 text-sm">
            View Portfolio
          </Link>
          <Link href="/booking" className="btn-secondary-light px-8 py-4 text-sm">
            Book a Session
          </Link>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3"
      >
        <motion.div
          animate={{ scaleY: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-[1px] h-8 bg-white/30 origin-top"
        />
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   2. SCROLL STORYTELLING — Large cinematic images
   ═══════════════════════════════════════════════ */
function ScrollStorytellingSection() {
  const storyImages = [
    PORTFOLIO_IMAGES[0],  // Wedding ceremony
    PORTFOLIO_IMAGES[2],  // Engagement couple
    PORTFOLIO_IMAGES[3],  // Portrait beauty
    PORTFOLIO_IMAGES[6],  // Fashion portrait
  ];

  return (
    <section className="bg-bg py-24 md:py-40">
      <div className="max-w-[1200px] mx-auto px-6">
        {storyImages.map((img, i) => (
          <StoryImage key={i} image={img} index={i} />
        ))}
      </div>
    </section>
  );
}

function StoryImage({ image, index }: { image: typeof PORTFOLIO_IMAGES[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <div ref={ref} className={`${index > 0 ? 'mt-32 md:mt-48' : ''}`}>
      <ScrollReveal>
        <div className="relative overflow-hidden rounded-2xl aspect-[16/10]">
          <motion.div style={{ y }} className="absolute inset-[-15%]">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover"
              loading="lazy"
              sizes="(max-width: 1200px) 100vw, 1200px"
            />
          </motion.div>
        </div>
        <div className="mt-6 flex items-center gap-3">
          <span className="text-text-tertiary text-xs tracking-[0.15em] uppercase">
            {image.category}
          </span>
          <span className="text-text-tertiary/30">|</span>
          <span className="text-text-secondary text-sm">
            {image.alt}
          </span>
        </div>
      </ScrollReveal>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   3. FEATURED PORTFOLIO — 2-column grid
   ═══════════════════════════════════════════════ */
function FeaturedPortfolioSection() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const featured = PORTFOLIO_IMAGES.slice(0, 6);

  return (
    <section className="py-24 md:py-40 px-6 bg-bg-white">
      <div className="max-w-[1200px] mx-auto">
        <ScrollReveal>
          <SectionHeading
            subtitle="Portfolio"
            title="Selected Work"
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featured.map((img, i) => (
            <ScrollReveal key={i} delay={i * 0.08}>
              <motion.div
                className="relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer group"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => {
                  setLightboxIndex(i);
                  setLightboxOpen(true);
                }}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
                <div className="absolute inset-0 shadow-none group-hover:shadow-xl transition-shadow duration-500 rounded-xl" />
              </motion.div>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delay={0.3}>
          <div className="text-center mt-16">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 text-gold text-sm font-medium hover:gap-3 transition-all duration-300"
            >
              View All Work <ArrowRight size={16} />
            </Link>
          </div>
        </ScrollReveal>
      </div>

      <Lightbox
        images={featured}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </section>
  );
}

/* ═══════════════════════════════════════════════
   4. SERVICES — Card grid
   ═══════════════════════════════════════════════ */
function ServicesSection() {
  return (
    <section className="py-24 md:py-40 px-6 bg-bg-light">
      <div className="max-w-[1200px] mx-auto">
        <ScrollReveal>
          <SectionHeading
            subtitle="Services"
            title="What We Offer"
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service, i) => (
            <ScrollReveal key={service.id} delay={i * 0.1}>
              <Link href="/services" className="block h-full">
                <div className="card h-full flex flex-col overflow-hidden group">
                  {/* Image */}
                  <div className="relative aspect-[3/2] rounded-t-xl overflow-hidden">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-serif text-xl text-text-primary mb-2">
                      {service.title}
                    </h3>
                    <p className="text-text-secondary text-sm leading-relaxed mb-4 flex-1">
                      {service.description}
                    </p>
                    <p className="text-gold text-sm font-medium mb-3">
                      Starting at ${service.startingPrice.toLocaleString()}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-gold text-xs font-medium group-hover:gap-2.5 transition-all duration-300">
                      Learn More <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   5. TESTIMONIALS — Centered rotating quotes
   ═══════════════════════════════════════════════ */
function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!autoplay) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [autoplay]);

  return (
    <section className="py-24 md:py-40 px-6 bg-bg-white">
      <div
        className="max-w-3xl mx-auto text-center"
        onMouseEnter={() => setAutoplay(false)}
        onMouseLeave={() => setAutoplay(true)}
      >
        {/* Giant quote mark */}
        <div className="relative">
          <span className="absolute -top-16 left-1/2 -translate-x-1/2 font-serif text-[160px] md:text-[200px] leading-none text-gold/10 select-none pointer-events-none">
            &ldquo;
          </span>
        </div>

        <motion.div
          key={current}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="pt-16"
        >
          {/* Quote */}
          <p className="font-serif text-2xl md:text-3xl italic text-text-primary leading-relaxed mb-10 max-w-2xl mx-auto">
            &ldquo;{TESTIMONIALS[current].content}&rdquo;
          </p>

          {/* Stars */}
          <div className="flex justify-center gap-1 mb-6">
            {[...Array(TESTIMONIALS[current].rating)].map((_, i) => (
              <Star key={i} size={14} className="text-gold fill-gold" />
            ))}
          </div>

          {/* Client info */}
          <p className="text-text-primary text-sm font-medium">
            {TESTIMONIALS[current].name}
          </p>
          <p className="text-text-tertiary text-xs mt-1">
            {TESTIMONIALS[current].role}
          </p>
        </motion.div>

        {/* Dots indicator */}
        <div className="flex justify-center gap-2 mt-12">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-500 ${
                i === current
                  ? 'bg-gold w-6'
                  : 'bg-text-tertiary/20 w-2 hover:bg-text-tertiary/40'
              }`}
              aria-label={`Go to testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   6. INSTAGRAM — 6-column grid
   ═══════════════════════════════════════════════ */
function InstagramSection() {
  return (
    <section className="py-24 md:py-32 px-6 bg-bg-light">
      <div className="max-w-[1200px] mx-auto">
        <ScrollReveal>
          <SectionHeading
            subtitle="Instagram"
            title="Follow Along"
          />
        </ScrollReveal>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {INSTAGRAM_FEED.map((post, i) => (
            <ScrollReveal key={i} delay={i * 0.06}>
              <a
                href={SITE_CONFIG.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-lg block"
              >
                <Image
                  src={post.src}
                  alt={post.alt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
                />
                <div className="absolute inset-0 bg-gold/0 group-hover:bg-gold/15 transition-colors duration-500" />
              </a>
            </ScrollReveal>
          ))}
        </div>

        <div className="text-center mt-10">
          <a
            href={SITE_CONFIG.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary text-sm hover:text-gold transition-colors duration-300"
          >
            @udayphotography
          </a>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   7. CTA — Full-width dark section
   ═══════════════════════════════════════════════ */
function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, -80]);

  return (
    <section ref={ref} className="relative py-32 md:py-48 overflow-hidden bg-bg-dark">
      {/* Parallax background */}
      <motion.div style={{ y: bgY }} className="absolute inset-[-20%]">
        <Image
          src="https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1920&q=80"
          alt="Beautiful couple"
          fill
          className="object-cover"
          loading="lazy"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/70" />
      </motion.div>

      {/* Content */}
      <div className="relative z-10 max-w-3xl mx-auto text-center px-6">
        <ScrollReveal>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-white leading-[1.1] mb-6">
            Your Story Deserves to Be Beautifully Told
          </h2>
          <p className="text-white/40 text-sm tracking-wide mb-10">
            Limited availability for 2026
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/booking" className="btn-primary-light px-8 py-4 text-sm">
              Book a Session
            </Link>
            <Link href="/contact" className="btn-secondary-light px-8 py-4 text-sm">
              Get in Touch
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════
   MAIN HOME PAGE
   ═══════════════════════════════════════════════ */
export default function Home() {
  return (
    <>
      <HeroSection />
      <ScrollStorytellingSection />
      <FeaturedPortfolioSection />
      <ServicesSection />
      <TestimonialsSection />
      <InstagramSection />
      <CTASection />
    </>
  );
}
