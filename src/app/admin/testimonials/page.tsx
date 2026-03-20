import Link from 'next/link';
import { Star, Plus, Pencil } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import type { Tables } from '@/lib/supabase/types';
import DeleteTestimonialButton from './DeleteTestimonialButton';

// ─── Star Rating Display ─────────────────────────────────────────
function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={
            i < rating
              ? 'text-gold fill-gold'
              : 'text-gray-200'
          }
        />
      ))}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────
export default async function TestimonialsPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });

  const testimonials = (data ?? []) as Tables<'testimonials'>[];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-text-primary mb-1">
            Testimonials
          </h1>
          <p className="text-text-tertiary text-sm">
            Manage client reviews and testimonials.
          </p>
        </div>
        <Link
          href="/admin/testimonials/new"
          className="inline-flex items-center gap-2 bg-gold text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-gold/90 transition-colors"
        >
          <Plus size={16} />
          Add Testimonial
        </Link>
      </div>

      {/* Grid */}
      {testimonials && testimonials.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-white rounded-xl border border-border p-5"
            >
              {/* Top row: name + featured badge */}
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-medium text-text-primary text-sm">
                  {testimonial.name}
                </h3>
                {testimonial.is_featured && (
                  <span className="bg-gold-bg text-gold px-2.5 py-1 rounded-full text-[10px] font-medium">
                    Featured
                  </span>
                )}
              </div>

              {/* Role */}
              <p className="text-text-tertiary text-xs mb-3">
                {testimonial.role}
              </p>

              {/* Rating */}
              <div className="mb-3">
                <StarRating rating={testimonial.rating} />
              </div>

              {/* Content (truncated to 2 lines) */}
              <p className="text-text-secondary text-sm leading-relaxed line-clamp-2 mb-4">
                {testimonial.content}
              </p>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-3 border-t border-border">
                <Link
                  href={`/admin/testimonials/${testimonial.id}/edit`}
                  className="flex items-center gap-1.5 text-text-tertiary hover:text-gold text-xs transition-colors"
                >
                  <Pencil size={14} />
                  Edit
                </Link>
                <DeleteTestimonialButton id={testimonial.id} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <Star size={32} className="mx-auto text-text-tertiary mb-3" />
          <h3 className="font-medium text-text-primary mb-1">
            No testimonials yet
          </h3>
          <p className="text-text-tertiary text-sm mb-4">
            Add your first client testimonial to showcase on your site.
          </p>
          <Link
            href="/admin/testimonials/new"
            className="inline-flex items-center gap-2 bg-gold text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-gold/90 transition-colors"
          >
            <Plus size={16} />
            Add Testimonial
          </Link>
        </div>
      )}
    </div>
  );
}
