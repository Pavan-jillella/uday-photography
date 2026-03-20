'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Lock,
  ArrowUpRight,
  Images,
  Calendar,
  FolderOpen,
} from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import { createClient } from '@/lib/supabase/client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyQuery = any;

interface GallerySummary {
  id: string;
  title: string;
  slug: string;
  cover_image: string | null;
  client_name: string;
  event_date: string | null;
  photo_count: number;
  password: string | null;
}

export default function ClientPortalPage() {
  const [email, setEmail] = useState('');
  const [searching, setSearching] = useState(false);
  const [galleries, setGalleries] = useState<GallerySummary[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setSearched(false);

    const supabase = createClient();
    const { data } = await (supabase.from('galleries') as AnyQuery)
      .select('id, title, slug, cover_image, client_name, event_date, photo_count, password')
      .eq('client_email', email.toLowerCase().trim())
      .in('status', ['published', 'delivered'])
      .order('created_at', { ascending: false });

    setGalleries(data || []);
    setSearched(true);
    setSearching(false);
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-bg pt-40 pb-16 px-6">
        <div className="max-w-[980px] mx-auto text-center">
          <ScrollReveal>
            <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-5">
              Client Portal
            </p>
            <h1 className="font-serif text-5xl md:text-7xl text-text-primary mb-4">
              Your <span className="italic text-gold">Galleries</span>
            </h1>
            <p className="text-text-secondary text-base max-w-md mx-auto leading-relaxed">
              Access your private photo galleries. Enter the email address used
              for your session.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Search Form */}
      <section className="bg-bg-white py-16 px-6">
        <div className="max-w-md mx-auto">
          <ScrollReveal>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-bg-light border border-border flex items-center justify-center mx-auto mb-6">
                <Lock size={22} className="text-gold" />
              </div>
            </div>

            <form onSubmit={handleSearch} className="space-y-5">
              <div>
                <label className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block">
                  Your Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-apple"
                  placeholder="your@email.com"
                />
              </div>

              <button
                type="submit"
                disabled={searching}
                className="btn-primary w-full py-4 text-sm disabled:opacity-50"
              >
                {searching ? 'Searching...' : 'Find My Galleries'}
                <ArrowUpRight size={14} />
              </button>
            </form>

            <p className="text-text-tertiary text-xs text-center mt-4">
              Use the email address provided during your session booking.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Results */}
      {searched && (
        <section className="bg-bg py-16 px-6 min-h-[30vh]">
          <div className="max-w-[1000px] mx-auto">
            <ScrollReveal>
              {galleries.length === 0 ? (
                <div className="text-center py-16">
                  <FolderOpen size={40} className="text-text-tertiary mx-auto mb-4" />
                  <h3 className="font-serif text-2xl text-text-primary mb-2">
                    No Galleries Found
                  </h3>
                  <p className="text-text-secondary text-sm mb-6 max-w-sm mx-auto">
                    We couldn&apos;t find any galleries for this email. If you believe this is
                    an error, please contact us.
                  </p>
                  <Link
                    href="/contact"
                    className="btn-secondary inline-flex items-center gap-2 text-sm"
                  >
                    Contact Us <ArrowUpRight size={14} />
                  </Link>
                </div>
              ) : (
                <>
                  <h2 className="font-serif text-2xl text-text-primary mb-6">
                    Your Galleries ({galleries.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {galleries.map((g) => (
                      <Link
                        key={g.id}
                        href={`/gallery/${g.slug}`}
                        className="group bg-white rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300"
                      >
                        {/* Cover */}
                        <div className="relative aspect-[16/10] bg-bg-light overflow-hidden">
                          {g.cover_image ? (
                            <Image
                              src={g.cover_image}
                              alt={g.title}
                              fill
                              className="object-cover transition-transform duration-700 group-hover:scale-105"
                              sizes="(max-width: 768px) 100vw, 50vw"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Images size={40} className="text-text-tertiary" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        </div>

                        {/* Info */}
                        <div className="p-6">
                          <h3 className="font-serif text-xl text-text-primary mb-1 group-hover:text-gold transition-colors">
                            {g.title}
                          </h3>
                          <div className="flex items-center gap-4 text-text-tertiary text-xs mt-3">
                            {g.event_date && (
                              <span className="flex items-center gap-1.5">
                                <Calendar size={12} />
                                {new Date(g.event_date).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </span>
                            )}
                            <span className="flex items-center gap-1.5">
                              <Images size={12} />
                              {g.photo_count} photos
                            </span>
                            {g.password && (
                              <span className="flex items-center gap-1.5">
                                <Lock size={12} />
                                Password protected
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Help Section */}
      <section className="bg-bg-light py-16 px-6">
        <ScrollReveal>
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-2xl md:text-3xl text-text-primary mb-3">
              Need <span className="italic text-gold">Help</span>?
            </h2>
            <p className="text-text-secondary text-sm mb-8 leading-relaxed">
              If you can&apos;t find your gallery or need assistance with downloads,
              we&apos;re here to help.
            </p>
            <Link
              href="/contact"
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              Contact Us
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
