import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { deletePortfolioImage } from '@/lib/actions';
import type { Tables } from '@/lib/supabase/types';
import { Plus, Pencil, Star, Image as ImageIcon } from 'lucide-react';
import { DeleteImageButton } from './DeleteImageButton';

export default async function AdminPortfolioPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('portfolio_images')
    .select('*')
    .order('sort_order', { ascending: true });

  const images = (data ?? []) as Tables<'portfolio_images'>[];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-text-primary mb-1">
            Portfolio
          </h1>
          <p className="text-text-tertiary text-sm">
            {images?.length ?? 0} image{images?.length !== 1 ? 's' : ''} in
            your portfolio
          </p>
        </div>
        <Link
          href="/admin/portfolio/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-white text-sm font-medium rounded-full hover:bg-gold-dark transition-colors duration-200"
        >
          <Plus size={16} />
          Add Image
        </Link>
      </div>

      {/* Masonry Grid */}
      {images && images.length > 0 ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
          {images.map((image) => (
            <div
              key={image.id}
              className="bg-white rounded-xl border border-border overflow-hidden break-inside-avoid group relative"
            >
              {/* Thumbnail */}
              <div className="relative w-full">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  className="w-full h-auto object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                />

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                  <Link
                    href={`/admin/portfolio/${image.id}/edit`}
                    className="flex items-center gap-1.5 px-4 py-2 bg-white text-text-primary text-xs font-medium rounded-full shadow-lg hover:bg-bg-light transition-colors"
                  >
                    <Pencil size={12} />
                    Edit
                  </Link>
                  <DeleteImageButton
                    id={image.id}
                    alt={image.alt}
                    deleteAction={deletePortfolioImage}
                  />
                </div>
              </div>

              {/* Card Info */}
              <div className="p-3.5">
                <p className="text-sm text-text-primary font-medium truncate mb-2">
                  {image.alt}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-bg-light text-text-tertiary px-2.5 py-1 rounded-full text-[10px] tracking-wider uppercase">
                    {image.category}
                  </span>
                  {image.is_featured && (
                    <span className="bg-gold-bg text-gold px-2.5 py-1 rounded-full text-[10px] tracking-wider uppercase inline-flex items-center gap-1">
                      <Star size={8} fill="currentColor" />
                      Featured
                    </span>
                  )}
                  <span className="text-text-tertiary text-[10px] ml-auto tabular-nums">
                    #{image.sort_order}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-bg-light flex items-center justify-center mx-auto mb-4">
            <ImageIcon size={24} className="text-text-tertiary" />
          </div>
          <h3 className="font-serif text-xl text-text-primary mb-2">
            No images yet
          </h3>
          <p className="text-text-tertiary text-sm mb-6 max-w-sm mx-auto">
            Start building your portfolio by adding your first image.
          </p>
          <Link
            href="/admin/portfolio/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-white text-sm font-medium rounded-full hover:bg-gold-dark transition-colors duration-200"
          >
            <Plus size={16} />
            Add Your First Image
          </Link>
        </div>
      )}
    </div>
  );
}
