'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { createClient } from '@/lib/supabase/client';
import { updateGallery, updateGalleryStatus, deleteGalleryPhoto } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Upload,
  Trash2,
  Loader2,
  Eye,
  ExternalLink,
  Images,
  Copy,
  Check,
  GripVertical,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────
interface Gallery {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image: string | null;
  client_name: string;
  client_email: string;
  status: string;
  event_date: string | null;
  password: string | null;
  allow_downloads: boolean;
  allow_favorites: boolean;
  photo_count: number;
  total_size_bytes: number;
  created_at: string;
  expires_at: string | null;
}

interface GalleryPhoto {
  id: string;
  gallery_id: string;
  storage_path: string;
  thumbnail_path: string | null;
  filename: string;
  original_filename: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
}

// ─── Helpers ─────────────────────────────────────────────────────
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  published: 'bg-blue-50 text-blue-600',
  delivered: 'bg-green-50 text-green-600',
  archived: 'bg-red-50 text-red-600',
};

// ─── Page Component ──────────────────────────────────────────────
export default function AdminGalleryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const supabase = createClient();

  // State
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const [uploadedCount, setUploadedCount] = useState(0);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // Deleting photo state
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);

  // ─── Data Fetching ───────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: galleryData, error: galleryError } = await (supabase.from('galleries') as any)
      .select('*')
      .eq('id', id)
      .single();

    if (galleryError) {
      setError(galleryError.message);
      setLoading(false);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: photosData, error: photosError } = await (supabase.from('gallery_photos') as any)
      .select('*')
      .eq('gallery_id', id)
      .order('sort_order');

    if (photosError) {
      setError(photosError.message);
      setLoading(false);
      return;
    }

    setGallery(galleryData as Gallery);
    setPhotos((photosData ?? []) as GalleryPhoto[]);
    setLoading(false);
  }, [id, supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── Gallery Save ────────────────────────────────────────────
  const handleSaveGallery = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!gallery) return;

    setSaving(true);
    setSaveMessage(null);

    const formData = new FormData(e.currentTarget);
    formData.set('id', gallery.id);
    formData.set(
      'allow_downloads',
      formData.get('allow_downloads') ? 'true' : 'false'
    );
    formData.set(
      'allow_favorites',
      formData.get('allow_favorites') ? 'true' : 'false'
    );

    const result = await updateGallery(formData);

    if (result?.error) {
      setSaveMessage(`Error: ${result.error}`);
    } else {
      setSaveMessage('Gallery saved successfully');
      await fetchData();
    }

    setSaving(false);
    setTimeout(() => setSaveMessage(null), 3000);
  };

  // ─── Status Toggle ───────────────────────────────────────────
  const handleStatusToggle = async () => {
    if (!gallery) return;
    const newStatus = gallery.status === 'published' ? 'draft' : 'published';
    const result = await updateGalleryStatus(gallery.id, newStatus);
    if (!result?.error) {
      await fetchData();
    }
  };

  // ─── Photo Upload ────────────────────────────────────────────
  const handleUpload = async (files: FileList | File[]) => {
    if (!gallery || files.length === 0) return;

    setUploading(true);
    setUploadCount(files.length);
    setUploadedCount(0);
    setUploadErrors([]);

    const fileArray = Array.from(files);
    let successCount = 0;
    const errors: string[] = [];

    for (const file of fileArray) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('gallery_id', gallery.id);

        const response = await fetch('/api/gallery/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          errors.push(`${file.name}: ${data.error || 'Upload failed'}`);
        } else {
          successCount++;
        }
      } catch {
        errors.push(`${file.name}: Network error`);
      }
      setUploadedCount((prev) => prev + 1);
    }

    setUploadErrors(errors);
    setUploading(false);

    if (successCount > 0) {
      await fetchData();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleUpload(e.target.files);
      e.target.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) {
      handleUpload(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
  };

  // ─── Delete Photo ────────────────────────────────────────────
  const handleDeletePhoto = async (photoId: string) => {
    if (!confirm('Delete this photo? This cannot be undone.')) return;

    setDeletingPhotoId(photoId);
    const result = await deleteGalleryPhoto(photoId, id);

    if (result?.error) {
      alert(`Failed to delete: ${result.error}`);
    } else {
      await fetchData();
    }
    setDeletingPhotoId(null);
  };

  // ─── Set Cover Photo ────────────────────────────────────────
  const handleSetCover = async (photo: GalleryPhoto) => {
    if (!gallery) return;
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/gallery-photos/${photo.storage_path}`;
    const formData = new FormData();
    formData.set('id', gallery.id);
    formData.set('title', gallery.title);
    formData.set('slug', gallery.slug);
    formData.set('description', gallery.description);
    formData.set('client_name', gallery.client_name);
    formData.set('client_email', gallery.client_email);
    formData.set('password', gallery.password || '');
    formData.set('event_date', gallery.event_date || '');
    formData.set('allow_downloads', gallery.allow_downloads ? 'true' : 'false');
    formData.set('allow_favorites', gallery.allow_favorites ? 'true' : 'false');
    formData.set('cover_image', url);

    const result = await updateGallery(formData);
    if (!result?.error) {
      await fetchData();
    }
  };

  // ─── Copy Link ───────────────────────────────────────────────
  const handleCopyLink = () => {
    if (!gallery) return;
    const url = `${window.location.origin}/gallery/${gallery.slug}`;
    navigator.clipboard.writeText(url);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  // ─── Photo Thumbnail URL ────────────────────────────────────
  const getPhotoUrl = (photo: GalleryPhoto) => {
    const path = photo.thumbnail_path || photo.storage_path;
    return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/gallery-photos/${path}`;
  };

  // ─── Loading Skeleton ────────────────────────────────────────
  if (loading) {
    return (
      <div>
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-bg-light rounded-lg animate-pulse" />
          <div className="h-8 w-64 bg-bg-light rounded-lg animate-pulse" />
        </div>
        <div className="bg-white rounded-xl border border-border p-6 mb-6">
          <div className="space-y-4">
            <div className="h-10 bg-bg-light rounded-lg animate-pulse" />
            <div className="h-10 bg-bg-light rounded-lg animate-pulse" />
            <div className="h-24 bg-bg-light rounded-lg animate-pulse" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-10 bg-bg-light rounded-lg animate-pulse" />
              <div className="h-10 bg-bg-light rounded-lg animate-pulse" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border p-6">
          <div className="h-40 bg-bg-light rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  // ─── Error State ─────────────────────────────────────────────
  if (error || !gallery) {
    return (
      <div>
        <Link
          href="/admin/galleries"
          className="inline-flex items-center gap-2 text-text-tertiary hover:text-text-primary text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Galleries
        </Link>
        <div className="bg-white rounded-xl border border-border p-16 text-center">
          <p className="text-red-500 mb-4">{error || 'Gallery not found'}</p>
          <Link
            href="/admin/galleries"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-white text-sm font-medium rounded-full hover:bg-gold-dark transition-colors"
          >
            Return to Galleries
          </Link>
        </div>
      </div>
    );
  }

  // Compute totals from photos array
  const totalPhotoCount = photos.length;
  const totalSize = photos.reduce((sum, p) => sum + (p.size_bytes || 0), 0);
  const galleryUrl = `/gallery/${gallery.slug}`;

  // ─── Render ──────────────────────────────────────────────────
  return (
    <div>
      {/* ── Top Bar ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Link
            href="/admin/galleries"
            className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-bg-light text-text-tertiary hover:text-text-primary transition-colors shrink-0"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl text-text-primary truncate">
            {gallery.title}
          </h1>
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase shrink-0 ${STATUS_COLORS[gallery.status] ?? 'bg-gray-100 text-gray-600'}`}
          >
            {gallery.status}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={galleryUrl}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-light rounded-lg border border-border transition-colors"
          >
            <Eye size={14} />
            View Gallery
            <ExternalLink size={10} />
          </Link>

          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-light rounded-lg border border-border transition-colors"
          >
            {linkCopied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
            {linkCopied ? 'Copied!' : 'Copy Link'}
          </button>

          <button
            onClick={handleStatusToggle}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
              gallery.status === 'published'
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                : 'bg-gold text-white hover:bg-gold-dark'
            }`}
          >
            {gallery.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
        </div>
      </div>

      {/* ── Gallery Details Form ───────────────────────────────── */}
      <div className="bg-white rounded-xl border border-border p-6 mb-6">
        <h2 className="font-serif text-xl text-text-primary mb-6">
          Gallery Details
        </h2>

        <form onSubmit={handleSaveGallery} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Title
            </label>
            <input
              type="text"
              name="title"
              defaultValue={gallery.title}
              required
              className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold transition-colors"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Slug
            </label>
            <input
              type="text"
              name="slug"
              defaultValue={gallery.slug}
              required
              className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Description
            </label>
            <textarea
              name="description"
              rows={3}
              defaultValue={gallery.description}
              className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold transition-colors resize-none"
            />
          </div>

          {/* Client Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Client Name
              </label>
              <input
                type="text"
                name="client_name"
                defaultValue={gallery.client_name}
                required
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Client Email
              </label>
              <input
                type="email"
                name="client_email"
                defaultValue={gallery.client_email}
                required
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold transition-colors"
              />
            </div>
          </div>

          {/* Event Date & Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Event Date
              </label>
              <input
                type="date"
                name="event_date"
                defaultValue={gallery.event_date || ''}
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Password
              </label>
              <input
                type="text"
                name="password"
                defaultValue={gallery.password || ''}
                placeholder="Leave blank for no password"
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold/20 focus:border-gold transition-colors"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                name="allow_downloads"
                value="true"
                defaultChecked={gallery.allow_downloads}
                className="w-4 h-4 rounded border-border text-gold focus:ring-gold/20"
              />
              <span className="text-sm text-text-secondary">Allow Downloads</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                name="allow_favorites"
                value="true"
                defaultChecked={gallery.allow_favorites}
                className="w-4 h-4 rounded border-border text-gold focus:ring-gold/20"
              />
              <span className="text-sm text-text-secondary">Allow Favorites</span>
            </label>
          </div>

          {/* Save */}
          <div className="flex items-center gap-3 pt-4 border-t border-border">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-white text-sm font-medium rounded-full hover:bg-gold-dark transition-colors disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            {saveMessage && (
              <span
                className={`text-sm ${
                  saveMessage.startsWith('Error') ? 'text-red-500' : 'text-green-600'
                }`}
              >
                {saveMessage}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* ── Gallery Link Section ───────────────────────────────── */}
      <div className="bg-white rounded-xl border border-border p-6 mb-6">
        <h2 className="font-serif text-xl text-text-primary mb-4">
          Gallery Link
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1 flex items-center gap-2 px-4 py-2.5 bg-bg-light rounded-lg border border-border">
            <span className="text-sm text-text-secondary truncate">
              {typeof window !== 'undefined'
                ? `${window.location.origin}${galleryUrl}`
                : galleryUrl}
            </span>
          </div>
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-text-secondary hover:text-text-primary border border-border rounded-lg hover:bg-bg-light transition-colors shrink-0"
          >
            {linkCopied ? (
              <Check size={14} className="text-green-500" />
            ) : (
              <Copy size={14} />
            )}
            {linkCopied ? 'Copied!' : 'Copy to Clipboard'}
          </button>
        </div>
        {gallery.password && (
          <div className="mt-3 flex items-center gap-2 text-sm text-text-tertiary">
            <span className="font-medium text-text-secondary">Password:</span>
            <code className="px-2 py-0.5 bg-bg-light rounded text-xs">
              {gallery.password}
            </code>
          </div>
        )}
      </div>

      {/* ── Photo Upload ───────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-border p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-xl text-text-primary">
            Photos
          </h2>
          <div className="flex items-center gap-3 text-sm text-text-tertiary">
            <span className="inline-flex items-center gap-1">
              <Images size={14} />
              {totalPhotoCount} photo{totalPhotoCount !== 1 ? 's' : ''}
            </span>
            <span>{formatBytes(totalSize)}</span>
          </div>
        </div>

        {/* Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => document.getElementById('photo-upload-input')?.click()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
            dragOver
              ? 'border-gold bg-gold/5'
              : 'border-border hover:border-gold'
          }`}
        >
          <input
            id="photo-upload-input"
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          {uploading ? (
            <div className="space-y-3">
              <Loader2 size={32} className="mx-auto text-gold animate-spin" />
              <p className="text-sm text-text-secondary">
                Uploading {uploadedCount} of {uploadCount} photos...
              </p>
              <div className="w-48 mx-auto bg-bg-light rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gold rounded-full transition-all duration-300"
                  style={{
                    width: `${uploadCount > 0 ? (uploadedCount / uploadCount) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <>
              <Upload size={32} className="mx-auto text-text-tertiary mb-3" />
              <p className="text-sm text-text-secondary mb-1">
                Drag & drop photos here, or click to browse
              </p>
              <p className="text-xs text-text-tertiary">
                Supports JPG, PNG, WebP, HEIC
              </p>
            </>
          )}
        </div>

        {/* Upload Errors */}
        {uploadErrors.length > 0 && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm font-medium text-red-700 mb-2">
              Some uploads failed:
            </p>
            <ul className="space-y-1">
              {uploadErrors.map((err, i) => (
                <li key={i} className="text-xs text-red-600">
                  {err}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Photo Grid */}
        {photos.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="rounded-lg overflow-hidden border border-border group relative"
              >
                {/* Thumbnail */}
                <div className="relative aspect-square bg-bg-light">
                  <Image
                    src={getPhotoUrl(photo)}
                    alt={photo.original_filename || photo.filename}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                  />

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSetCover(photo)}
                        className="px-2.5 py-1.5 bg-white text-xs font-medium text-text-primary rounded-lg hover:bg-gold hover:text-white transition-colors"
                        title="Set as Cover"
                      >
                        Set as Cover
                      </button>
                      <button
                        onClick={() => handleDeletePhoto(photo.id)}
                        disabled={deletingPhotoId === photo.id}
                        className="p-1.5 bg-white text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-colors disabled:opacity-50"
                        title="Delete Photo"
                      >
                        {deletingPhotoId === photo.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Cover Badge */}
                  {gallery.cover_image &&
                    gallery.cover_image.includes(photo.storage_path) && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-gold text-white text-[10px] font-medium uppercase tracking-wider rounded-full">
                        Cover
                      </div>
                    )}

                  {/* Drag Handle */}
                  <div className="absolute top-2 right-2 p-1 bg-white/80 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                    <GripVertical size={12} className="text-text-tertiary" />
                  </div>
                </div>

                {/* Info */}
                <div className="p-2.5">
                  <p className="text-xs text-text-primary truncate font-medium">
                    {photo.original_filename || photo.filename}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-text-tertiary mt-1">
                    {photo.width && photo.height && (
                      <span>
                        {photo.width}&times;{photo.height}
                      </span>
                    )}
                    <span>{formatBytes(photo.size_bytes)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty Photo State */}
        {photos.length === 0 && !uploading && (
          <div className="text-center py-8 mt-4">
            <Images size={24} className="mx-auto text-text-tertiary mb-2" />
            <p className="text-sm text-text-tertiary">
              No photos yet. Upload some to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
