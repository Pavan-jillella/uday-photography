'use client';

import { use, useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Lock,
  Eye,
  EyeOff,
  Download,
  Heart,
  Grid,
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Images,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { toggleFavorite } from '@/lib/actions';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyQuery = any;

interface Gallery {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image: string | null;
  client_name: string;
  client_email: string;
  password: string | null;
  status: string;
  event_date: string | null;
  allow_downloads: boolean;
  allow_favorites: boolean;
  photo_count: number;
}

interface Photo {
  id: string;
  storage_path: string;
  thumbnail_path: string | null;
  original_filename: string;
  width: number;
  height: number;
  blurhash: string | null;
  sort_order: number;
}

export default function GalleryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const clientId = typeof window !== 'undefined'
    ? localStorage.getItem('uday_client_id') || (() => {
        const id = crypto.randomUUID();
        localStorage.setItem('uday_client_id', id);
        return id;
      })()
    : 'anonymous';

  const getSupabase = useCallback(() => createClient(), []);
  const storageBase = (process.env.NEXT_PUBLIC_SUPABASE_URL || '') + '/storage/v1/object/public/gallery-photos/';

  // Fetch gallery
  useEffect(() => {
    async function load() {
      const supabase = getSupabase();
      const { data: g } = await (supabase.from('galleries') as AnyQuery)
        .select('*')
        .eq('slug', slug)
        .in('status', ['published', 'delivered'])
        .single();

      if (!g) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setGallery(g);

      // If no password, auto-authenticate
      if (!g.password) {
        setAuthenticated(true);
        await loadPhotos(g.id);
      }

      setLoading(false);
    }
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadPhotos = useCallback(async (galleryId: string) => {
    const supabase = getSupabase();
    const { data: photos } = await (supabase.from('gallery_photos') as AnyQuery)
      .select('*')
      .eq('gallery_id', galleryId)
      .order('sort_order');

    setPhotos(photos || []);

    // Load favorites
    const { data: favs } = await (supabase.from('gallery_favorites') as AnyQuery)
      .select('photo_id')
      .eq('gallery_id', galleryId)
      .eq('client_identifier', clientId);

    if (favs) {
      setFavorites(new Set(favs.map((f: { photo_id: string }) => f.photo_id)));
    }

    // Log view
    await (supabase.from('gallery_activity') as AnyQuery).insert({
      gallery_id: galleryId,
      action: 'viewed',
      client_identifier: clientId,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gallery) return;

    if (password === gallery.password) {
      setAuthenticated(true);
      setPasswordError(false);
      await loadPhotos(gallery.id);
    } else {
      setPasswordError(true);
    }
  };

  const handleToggleFavorite = async (photoId: string) => {
    if (!gallery) return;
    const isFav = favorites.has(photoId);

    // Optimistic update
    setFavorites((prev) => {
      const next = new Set(prev);
      if (isFav) next.delete(photoId);
      else next.add(photoId);
      return next;
    });

    await toggleFavorite(gallery.id, photoId, clientId, isFav);
  };

  const handleDownload = async (photoId: string) => {
    if (!gallery) return;
    setDownloading(photoId);

    try {
      const res = await fetch(
        `/api/gallery/download?gallery_id=${gallery.id}&photo_id=${photoId}&client=${clientId}`
      );
      const data = await res.json();
      if (data.url) {
        const a = document.createElement('a');
        a.href = data.url;
        a.download = data.filename;
        a.click();
      }
    } catch {}

    setDownloading(null);
  };

  const handleDownloadAll = async () => {
    if (!gallery) return;
    setDownloadingAll(true);

    try {
      const res = await fetch(
        `/api/gallery/download?gallery_id=${gallery.id}&client=${clientId}`
      );
      const data = await res.json();
      if (data.photos) {
        // Download each with a slight delay
        for (const photo of data.photos) {
          const a = document.createElement('a');
          a.href = photo.url;
          a.download = photo.filename;
          a.click();
          await new Promise((r) => setTimeout(r, 300));
        }
      }
    } catch {}

    setDownloadingAll(false);
  };

  const displayedPhotos = activeTab === 'favorites'
    ? photos.filter((p) => favorites.has(p.id))
    : photos;

  const openLightbox = (photo: Photo) => {
    setLightboxPhoto(photo);
    setLightboxIndex(displayedPhotos.indexOf(photo));
  };

  const nextPhoto = () => {
    const next = (lightboxIndex + 1) % displayedPhotos.length;
    setLightboxIndex(next);
    setLightboxPhoto(displayedPhotos[next]);
  };

  const prevPhoto = () => {
    const prev = (lightboxIndex - 1 + displayedPhotos.length) % displayedPhotos.length;
    setLightboxIndex(prev);
    setLightboxPhoto(displayedPhotos[prev]);
  };

  // LOADING STATE
  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-bg">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-bg-light" />
          <div className="h-4 w-40 bg-bg-light rounded" />
        </div>
      </section>
    );
  }

  // NOT FOUND
  if (notFound || !gallery) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-bg px-6 pt-20">
        <div className="text-center max-w-md">
          <Images size={48} className="text-text-tertiary mx-auto mb-6" />
          <h1 className="font-serif text-3xl text-text-primary mb-3">Gallery Not Found</h1>
          <p className="text-text-secondary text-sm mb-8">
            This gallery may have expired or the link is incorrect.
          </p>
          <Link href="/contact" className="btn-primary inline-flex items-center gap-2 text-sm">
            Contact Us <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
    );
  }

  // PASSWORD GATE
  if (!authenticated) {
    return (
      <section className="min-h-screen flex items-center justify-center px-6 bg-bg pt-20">
        <div className="max-w-md w-full">
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-bg-light border border-border flex items-center justify-center mx-auto mb-6">
              <Lock size={22} className="text-gold" />
            </div>
            <h1 className="font-serif text-4xl text-text-primary mb-2">
              {gallery.title}
            </h1>
            <p className="text-text-tertiary text-sm">
              Enter the password to view your gallery.
            </p>
            {gallery.client_name && (
              <p className="text-text-secondary text-xs mt-2">
                Prepared for {gallery.client_name}
              </p>
            )}
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <div>
              <label className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block">
                Gallery Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setPasswordError(false); }}
                  className={`input-apple pr-12 ${passwordError ? 'border-red-400' : ''}`}
                  placeholder="Enter gallery password"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwordError && (
                <p className="text-red-500 text-xs mt-2">Incorrect password. Please try again.</p>
              )}
            </div>

            <button type="submit" className="btn-primary w-full py-4 text-sm">
              View Gallery <ArrowUpRight size={14} />
            </button>
          </form>

          <p className="text-text-tertiary text-xs text-center mt-6">
            Your password was sent via email after your session.
          </p>

          <div className="text-center mt-8">
            <Link
              href="/contact"
              className="text-gold text-xs tracking-wider uppercase hover:underline"
            >
              Need help? Contact us
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // GALLERY VIEWER
  return (
    <>
      {/* Header */}
      <section className="bg-bg pt-32 pb-8 px-6">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="text-gold text-[11px] tracking-[0.2em] uppercase font-medium mb-2">
                {gallery.client_name ? `Prepared for ${gallery.client_name}` : 'Your Gallery'}
              </p>
              <h1 className="font-serif text-4xl md:text-5xl text-text-primary">
                {gallery.title}
              </h1>
              {gallery.description && (
                <p className="text-text-secondary text-sm mt-2 max-w-lg">
                  {gallery.description}
                </p>
              )}
              <div className="flex items-center gap-4 mt-3 text-text-tertiary text-xs">
                {gallery.event_date && (
                  <span className="flex items-center gap-1.5">
                    <Calendar size={12} />
                    {new Date(gallery.event_date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Images size={12} />
                  {photos.length} photos
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              {gallery.allow_downloads && (
                <button
                  onClick={handleDownloadAll}
                  disabled={downloadingAll}
                  className="btn-secondary px-5 py-2.5 text-xs inline-flex items-center gap-2 disabled:opacity-50"
                >
                  {downloadingAll ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                  Download All
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Filter tabs */}
      {gallery.allow_favorites && (
        <div className="sticky top-[56px] z-30 bg-bg-white/80 backdrop-blur-xl border-b border-border">
          <div className="max-w-[1400px] mx-auto px-6 py-3 flex gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-2 px-5 py-2 text-sm rounded-full transition-all duration-300 ${
                activeTab === 'all'
                  ? 'bg-text-primary text-white font-medium'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Grid size={12} /> All Photos
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-2 px-5 py-2 text-sm rounded-full transition-all duration-300 ${
                activeTab === 'favorites'
                  ? 'bg-text-primary text-white font-medium'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Heart size={12} /> Favorites
              {favorites.size > 0 && (
                <span className="text-[10px] bg-gold text-white rounded-full w-5 h-5 flex items-center justify-center">
                  {favorites.size}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      <section className="py-12 px-6 bg-bg min-h-[50vh]">
        <div className="max-w-[1400px] mx-auto">
          {displayedPhotos.length === 0 ? (
            <div className="text-center py-24">
              {activeTab === 'favorites' ? (
                <>
                  <Heart size={32} className="text-text-tertiary mx-auto mb-4" />
                  <p className="text-text-secondary text-sm">
                    No favorites yet. Click the heart icon on any photo to add it.
                  </p>
                </>
              ) : (
                <>
                  <Images size={32} className="text-text-tertiary mx-auto mb-4" />
                  <p className="text-text-secondary text-sm">
                    No photos in this gallery yet.
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {displayedPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="group relative aspect-square overflow-hidden rounded-xl cursor-pointer transition-all duration-500 hover:shadow-lg"
                  onClick={() => openLightbox(photo)}
                >
                  {/* Blurhash placeholder */}
                  {photo.blurhash && (
                    <img
                      src={photo.blurhash}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover"
                      aria-hidden
                    />
                  )}
                  <Image
                    src={`${storageBase}${photo.thumbnail_path || photo.storage_path}`}
                    alt={photo.original_filename}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500" />

                  {/* Action buttons */}
                  <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    {gallery.allow_favorites && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(photo.id);
                        }}
                        className={`w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center transition-colors ${
                          favorites.has(photo.id)
                            ? 'text-gold'
                            : 'text-text-secondary hover:text-gold'
                        }`}
                      >
                        <Heart
                          size={14}
                          fill={favorites.has(photo.id) ? 'currentColor' : 'none'}
                        />
                      </button>
                    )}
                    {gallery.allow_downloads && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(photo.id);
                        }}
                        disabled={downloading === photo.id}
                        className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50"
                      >
                        {downloading === photo.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Download size={14} />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Print Store CTA */}
      <section className="bg-bg-light py-16 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-serif text-2xl md:text-3xl text-text-primary mb-3">
            Love Your <span className="italic text-gold">Photos</span>?
          </h2>
          <p className="text-text-secondary text-sm mb-8 leading-relaxed">
            Turn your favorites into museum-quality prints, albums, and wall art.
          </p>
          <Link
            href="/print-store"
            className="btn-primary inline-flex items-center gap-2 text-sm"
          >
            Browse Print Store <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setLightboxPhoto(null)}
        >
          {/* Close button */}
          <button
            onClick={() => setLightboxPhoto(null)}
            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-all z-10"
          >
            <X size={20} />
          </button>

          {/* Nav arrows */}
          {displayedPhotos.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prevPhoto(); }}
                className="absolute left-4 md:left-8 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-all z-10"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); nextPhoto(); }}
                className="absolute right-4 md:right-8 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-all z-10"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          {/* Image */}
          <div
            className="relative max-w-[90vw] max-h-[85vh] w-full h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={`${storageBase}${lightboxPhoto.storage_path}`}
              alt={lightboxPhoto.original_filename}
              fill
              className="object-contain"
              sizes="90vw"
              priority
            />
          </div>

          {/* Bottom bar */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
            <span className="text-white/50 text-sm">
              {lightboxIndex + 1} / {displayedPhotos.length}
            </span>
            {gallery.allow_favorites && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleFavorite(lightboxPhoto.id);
                }}
                className={`w-10 h-10 rounded-full bg-white/10 flex items-center justify-center transition-colors ${
                  favorites.has(lightboxPhoto.id) ? 'text-gold' : 'text-white/60 hover:text-white'
                }`}
              >
                <Heart size={18} fill={favorites.has(lightboxPhoto.id) ? 'currentColor' : 'none'} />
              </button>
            )}
            {gallery.allow_downloads && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDownload(lightboxPhoto.id);
                }}
                disabled={downloading === lightboxPhoto.id}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors disabled:opacity-50"
              >
                {downloading === lightboxPhoto.id ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Download size={18} />
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
