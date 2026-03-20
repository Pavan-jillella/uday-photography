import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import {
  Plus,
  Camera,
  Lock,
  Eye,
  Pencil,
  Images,
  Calendar,
  User,
  ExternalLink,
} from 'lucide-react';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export default async function AdminGalleriesPage() {
  const supabase = await createClient();
  const { data } = await (supabase.from('galleries') as any)
    .select('*')
    .order('created_at', { ascending: false });

  const galleries = (data ?? []) as Array<{
    id: string;
    title: string;
    slug: string;
    description: string;
    cover_image: string | null;
    client_name: string;
    client_email: string;
    status: string;
    event_date: string | null;
    photo_count: number;
    total_size_bytes: number;
    created_at: string;
    password: string | null;
    allow_downloads: boolean;
    allow_favorites: boolean;
  }>;

  const totalCount = galleries.length;
  const draftCount = galleries.filter((g) => g.status === 'draft').length;
  const publishedCount = galleries.filter((g) => g.status === 'published').length;
  const deliveredCount = galleries.filter((g) => g.status === 'delivered').length;

  const statusColor: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600',
    published: 'bg-blue-50 text-blue-600',
    delivered: 'bg-green-50 text-green-600',
    archived: 'bg-red-50 text-red-600',
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-text-primary mb-1">
            Galleries
          </h1>
          <p className="text-text-tertiary text-sm">
            Manage your client photo galleries
          </p>
        </div>
        <Link
          href="/admin/galleries/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-white text-sm font-medium rounded-full hover:bg-gold-dark transition-colors duration-200"
        >
          <Plus size={16} />
          New Gallery
        </Link>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-border p-4">
          <p className="text-text-tertiary text-xs uppercase tracking-wider mb-1">
            Total
          </p>
          <p className="font-serif text-2xl text-text-primary">{totalCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-4">
          <p className="text-text-tertiary text-xs uppercase tracking-wider mb-1">
            Draft
          </p>
          <p className="font-serif text-2xl text-gray-500">{draftCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-4">
          <p className="text-text-tertiary text-xs uppercase tracking-wider mb-1">
            Published
          </p>
          <p className="font-serif text-2xl text-blue-600">{publishedCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-4">
          <p className="text-text-tertiary text-xs uppercase tracking-wider mb-1">
            Delivered
          </p>
          <p className="font-serif text-2xl text-green-600">{deliveredCount}</p>
        </div>
      </div>

      {/* Gallery Cards Grid */}
      {galleries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {galleries.map((gallery) => (
            <div
              key={gallery.id}
              className="bg-white rounded-xl border border-border overflow-hidden hover:shadow-md transition-all duration-300"
            >
              {/* Cover Image */}
              <div className="relative aspect-[16/9] bg-bg-light">
                {gallery.cover_image ? (
                  <Image
                    src={gallery.cover_image}
                    alt={gallery.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Camera size={32} className="text-text-tertiary" />
                  </div>
                )}
                {/* Status Badge */}
                <div className="absolute top-3 left-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider uppercase ${statusColor[gallery.status] ?? 'bg-gray-100 text-gray-600'}`}
                  >
                    {gallery.status}
                  </span>
                </div>
                {/* Password Indicator */}
                {gallery.password && (
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-1.5">
                    <Lock size={12} className="text-text-secondary" />
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-4">
                {/* Title & Client */}
                <h3 className="font-serif text-lg text-text-primary mb-1 truncate">
                  {gallery.title}
                </h3>
                <div className="flex items-center gap-4 text-text-tertiary text-xs mb-3">
                  <span className="inline-flex items-center gap-1">
                    <User size={12} />
                    {gallery.client_name}
                  </span>
                  {gallery.event_date && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(gallery.event_date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                </div>

                {/* Photo Count & Size */}
                <div className="flex items-center gap-4 text-text-tertiary text-xs mb-4">
                  <span className="inline-flex items-center gap-1">
                    <Images size={12} />
                    {gallery.photo_count} photo{gallery.photo_count !== 1 ? 's' : ''}
                  </span>
                  <span>{formatBytes(gallery.total_size_bytes)}</span>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-3 border-t border-border">
                  <Link
                    href={`/gallery/${gallery.slug}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-light rounded-lg transition-colors"
                  >
                    <Eye size={12} />
                    View
                    <ExternalLink size={10} />
                  </Link>
                  <Link
                    href={`/admin/galleries/${gallery.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-light rounded-lg transition-colors"
                  >
                    <Pencil size={12} />
                    Edit
                  </Link>
                  <div className="ml-auto flex items-center gap-1">
                    {gallery.status !== 'published' && (
                      <Link
                        href={`/admin/galleries/${gallery.id}?action=publish`}
                        className="px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                      >
                        Publish
                      </Link>
                    )}
                    {gallery.status !== 'delivered' && gallery.status === 'published' && (
                      <Link
                        href={`/admin/galleries/${gallery.id}?action=deliver`}
                        className="px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase text-green-600 hover:bg-green-50 rounded-full transition-colors"
                      >
                        Deliver
                      </Link>
                    )}
                    {gallery.status !== 'archived' && (
                      <Link
                        href={`/admin/galleries/${gallery.id}?action=archive`}
                        className="px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase text-red-500 hover:bg-red-50 rounded-full transition-colors"
                      >
                        Archive
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-xl border border-border p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-bg-light flex items-center justify-center mx-auto mb-4">
            <Images size={24} className="text-text-tertiary" />
          </div>
          <h3 className="font-serif text-xl text-text-primary mb-2">
            No galleries yet
          </h3>
          <p className="text-text-tertiary text-sm mb-6 max-w-sm mx-auto">
            Create your first gallery to start sharing photos with your clients.
          </p>
          <Link
            href="/admin/galleries/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-white text-sm font-medium rounded-full hover:bg-gold-dark transition-colors duration-200"
          >
            <Plus size={16} />
            Create Your First Gallery
          </Link>
        </div>
      )}
    </div>
  );
}
