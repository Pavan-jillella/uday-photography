'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Loader2, Eye, EyeOff } from 'lucide-react';
import { createGallery } from '@/lib/actions';

export default function NewGalleryPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [allowDownloads, setAllowDownloads] = useState(true);
  const [allowFavorites, setAllowFavorites] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }

  function handleTitleChange(value: string) {
    setTitle(value);
    setSlug(generateSlug(value));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('slug', slug);
    formData.append('description', description);
    formData.append('client_name', clientName);
    formData.append('client_email', clientEmail);
    formData.append('event_date', eventDate);
    formData.append('password', password);
    formData.append('allow_downloads', allowDownloads ? 'true' : 'false');
    formData.append('allow_favorites', allowFavorites ? 'true' : 'false');

    try {
      const result = await createGallery(formData);

      if (result?.error) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }

      router.push('/admin/galleries');
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/admin/galleries"
          className="inline-flex items-center gap-2 text-text-tertiary hover:text-text-primary transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Galleries
        </Link>
        <h1 className="font-serif text-3xl text-text-primary">New Gallery</h1>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-6 rounded-xl px-4 py-3 text-sm font-medium bg-red-50 text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="max-w-2xl">
        <div className="bg-white rounded-xl border border-border p-8 space-y-6">
          {/* Title */}
          <div>
            <label
              htmlFor="title"
              className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block"
            >
              Title *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Sarah & James Wedding"
              className="input-apple"
            />
          </div>

          {/* Slug */}
          <div>
            <label
              htmlFor="slug"
              className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block"
            >
              Slug *
            </label>
            <input
              id="slug"
              name="slug"
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="sarah-james-wedding"
              className="input-apple"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief description of the gallery..."
              className="input-apple resize-none"
            />
          </div>

          {/* Client Name */}
          <div>
            <label
              htmlFor="client_name"
              className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block"
            >
              Client Name *
            </label>
            <input
              id="client_name"
              name="client_name"
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client full name"
              className="input-apple"
            />
          </div>

          {/* Client Email */}
          <div>
            <label
              htmlFor="client_email"
              className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block"
            >
              Client Email *
            </label>
            <input
              id="client_email"
              name="client_email"
              type="email"
              required
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="client@example.com"
              className="input-apple"
            />
          </div>

          {/* Event Date */}
          <div>
            <label
              htmlFor="event_date"
              className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block"
            >
              Event Date
            </label>
            <input
              id="event_date"
              name="event_date"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="input-apple"
            />
          </div>

          {/* Gallery Password */}
          <div>
            <label
              htmlFor="password"
              className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block"
            >
              Gallery Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank for no password"
                className="input-apple pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            <p className="text-text-tertiary text-xs mt-1">
              If set, clients will need this password to access the gallery.
            </p>
          </div>

          {/* Allow Downloads */}
          <div className="flex items-center gap-3">
            <input
              id="allow_downloads"
              name="allow_downloads"
              type="checkbox"
              checked={allowDownloads}
              onChange={(e) => setAllowDownloads(e.target.checked)}
              className="w-5 h-5 rounded border-border text-gold focus:ring-gold"
            />
            <label htmlFor="allow_downloads" className="text-text-secondary text-sm">
              Allow Downloads
            </label>
          </div>

          {/* Allow Favorites */}
          <div className="flex items-center gap-3">
            <input
              id="allow_favorites"
              name="allow_favorites"
              type="checkbox"
              checked={allowFavorites}
              onChange={(e) => setAllowFavorites(e.target.checked)}
              className="w-5 h-5 rounded border-border text-gold focus:ring-gold"
            />
            <label htmlFor="allow_favorites" className="text-text-secondary text-sm">
              Allow Favorites
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-6">
          <Link
            href="/admin/galleries"
            className="text-text-tertiary hover:text-text-primary transition-colors text-sm"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 bg-gold hover:bg-gold/90 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Create Gallery
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
