'use client';

import Link from 'next/link';
import { SITE_CONFIG, NAV_LINKS } from '@/lib/constants';

export default function Footer() {
  const socials = [
    { label: 'Instagram', href: SITE_CONFIG.instagram },
    { label: 'YouTube', href: SITE_CONFIG.youtube },
    { label: 'Facebook', href: SITE_CONFIG.facebook },
    { label: 'Pinterest', href: SITE_CONFIG.pinterest },
  ];

  return (
    <footer>
      {/* CTA Section */}
      <div className="bg-bg-light">
        <div className="max-w-[1200px] mx-auto px-6 py-24 md:py-32 text-center">
          <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-6">
            Begin Your Story
          </p>
          <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl text-text-primary leading-[1.1] mb-4">
            Your Story Deserves to Be
            <br />
            <span className="font-serif italic text-gold">Beautifully Told</span>
          </h2>
          <p className="text-text-secondary text-base max-w-md mx-auto mb-10 leading-relaxed">
            Limited availability for 2026. Book your session and let&apos;s
            craft a visual story that will last forever.
          </p>
          <Link
            href="/booking"
            className="inline-block text-[13px] px-8 py-3.5 rounded-full bg-text-primary text-white hover:bg-gold transition-colors duration-300"
          >
            Book a Session
          </Link>
        </div>
      </div>

      {/* Footer Grid */}
      <div className="bg-bg-dark">
        <div className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {/* Brand */}
            <div>
              <span className="font-serif text-2xl text-white tracking-tight block mb-4">
                {SITE_CONFIG.name}
              </span>
              <p className="text-white/40 text-sm leading-relaxed mb-6 max-w-xs">
                Premium cinematic photography that captures the soul of your
                most precious moments.
              </p>
              <div className="flex gap-3">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-white/30 hover:text-gold transition-colors duration-300"
                    aria-label={s.label}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-white/30 mb-5 font-medium">
                Navigation
              </p>
              <ul className="space-y-3">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/50 hover:text-gold transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-white/30 mb-5 font-medium">
                Services
              </p>
              <ul className="space-y-3">
                {['Weddings', 'Engagements', 'Portraits', 'Events', 'Commercial'].map(
                  (item) => (
                    <li key={item}>
                      <Link
                        href="/services"
                        className="text-sm text-white/50 hover:text-gold transition-colors duration-300"
                      >
                        {item}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Connect */}
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-white/30 mb-5 font-medium">
                Connect
              </p>
              <ul className="space-y-3">
                <li>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="text-sm text-white/50 hover:text-gold transition-colors duration-300"
                  >
                    {SITE_CONFIG.email}
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${SITE_CONFIG.phone}`}
                    className="text-sm text-white/50 hover:text-gold transition-colors duration-300"
                  >
                    {SITE_CONFIG.phone}
                  </a>
                </li>
                <li>
                  <p className="text-sm text-white/50">{SITE_CONFIG.address}</p>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10">
          <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-white/25">
              &copy; {new Date().getFullYear()} {SITE_CONFIG.name}. All rights
              reserved.
            </p>
            <div className="flex gap-6">
              <Link
                href="/privacy"
                className="text-[11px] text-white/25 hover:text-white/50 transition-colors duration-300"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-[11px] text-white/25 hover:text-white/50 transition-colors duration-300"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
