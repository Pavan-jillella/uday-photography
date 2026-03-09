'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Award, BookOpen, Camera } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';

export default function AboutPage() {
  return (
    <>
      {/* Hero — full-width dark section */}
      <section className="relative bg-bg-black min-h-[70vh] flex items-center justify-center overflow-hidden">
        {/* Background image with dark overlay */}
        <Image
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920&q=80"
          alt="Uday — photographer"
          fill
          className="object-cover"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-black/60" />

        {/* Centered text */}
        <div className="relative z-10 text-center px-6 max-w-[980px] mx-auto py-32">
          <ScrollReveal>
            <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-4">
              The Artist
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-white leading-[1.05] mb-5">
              About <span className="italic">Uday</span>
            </h1>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <p className="text-white/60 text-lg max-w-lg mx-auto leading-relaxed">
              Where passion meets purpose, and every frame becomes a legacy.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Story Section */}
      <section className="bg-bg-white py-24 px-6">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left — portrait image */}
          <ScrollReveal direction="left">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
              <Image
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80"
                alt="Uday — photographer portrait"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </ScrollReveal>

          {/* Right — text content */}
          <ScrollReveal direction="right">
            <div>
              <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-4">
                My Story
              </p>
              <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-text-primary leading-[1.1] mb-6">
                Where Passion Meets Purpose
              </h2>
              <div className="space-y-4 text-text-secondary leading-relaxed">
                <p>
                  Photography found me at a very young age. What started as a fascination with light
                  and shadow became a lifelong pursuit of capturing the intangible — those fleeting
                  moments that define who we are.
                </p>
                <p>
                  Over the past 8 years, I&apos;ve had the privilege of documenting over 500 love stories
                  across the globe. From intimate elopements on cliffside overlooks to grand
                  celebrations in historic estates, every story has shaped my craft.
                </p>
                <p>
                  My approach is deeply rooted in authenticity. I don&apos;t just take photos — I create
                  visual heirlooms. Images that move you. Images that, decades from now, will
                  transport you back to exactly how you felt in that moment.
                </p>
              </div>
              <Link
                href="/contact"
                className="btn-primary inline-flex items-center gap-2 mt-8"
              >
                Let&apos;s Connect <ArrowUpRight size={14} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Philosophy Quote */}
      <section className="bg-bg-light py-24 md:py-32 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <ScrollReveal>
            <p className="font-serif italic text-3xl md:text-5xl text-text-primary leading-[1.3] mb-6">
              &ldquo;The best photographs are not posed — they are felt.&rdquo;
            </p>
            <p className="text-text-tertiary text-base">
              — Uday
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Awards & Recognition */}
      <section className="bg-bg-white py-24 md:py-32 px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-4">
                Recognition
              </p>
              <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-text-primary leading-[1.1]">
                Awards &amp; Publications
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Award,
                title: 'Awards',
                items: [
                  'ISPWP Wedding Photographer of the Year',
                  'Fearless Photographers Award (x12)',
                  'WPPI Second Place — Photojournalism',
                  'Best of Weddings — The Knot (2022–2026)',
                ],
              },
              {
                icon: BookOpen,
                title: 'Featured In',
                items: [
                  'Vogue Weddings',
                  'Martha Stewart Weddings',
                  'Brides Magazine',
                  'Style Me Pretty',
                  'Green Wedding Shoes',
                ],
              },
              {
                icon: Camera,
                title: 'Brands',
                items: [
                  'Canon Ambassador',
                  'Profoto Partnership',
                  'Artifact Uprising',
                  'DVLOP Presets',
                ],
              },
            ].map((section, i) => (
              <ScrollReveal key={i} delay={i * 0.15}>
                <div className="card p-8 h-full">
                  <section.icon className="text-gold mb-4" size={24} />
                  <h3 className="text-lg font-semibold text-text-primary mb-4">
                    {section.title}
                  </h3>
                  <ul className="space-y-3">
                    {section.items.map((item, j) => (
                      <li key={j} className="text-text-secondary text-sm flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold mt-1.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
