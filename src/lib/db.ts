import { createClient } from '@/lib/supabase/server';
import {
  SITE_CONFIG,
  SERVICES,
  PACKAGES,
  PORTFOLIO_IMAGES,
  TESTIMONIALS,
  BLOG_POSTS,
  INSTAGRAM_FEED,
  PRINT_PRODUCTS,
} from '@/lib/constants';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyQuery = any;

/**
 * Server-side data access layer.
 * Fetches from Supabase with fallback to hardcoded constants.
 * This ensures the site always works — even without a DB connection.
 *
 * Note: We cast Supabase queries to `any` because the auto-generated
 * Database types require a live Supabase connection to infer correctly.
 * Once you run `supabase gen types typescript`, remove the casts.
 */

export async function getSiteSettings() {
  try {
    const supabase = await createClient();
    const { data } = await (supabase.from('site_settings') as AnyQuery)
      .select('*')
      .single();

    if (data) {
      return {
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        email: data.email,
        phone: data.phone,
        address: data.address,
        instagram: data.instagram,
        facebook: data.facebook,
        pinterest: data.pinterest,
        youtube: data.youtube,
      };
    }
  } catch {}
  return SITE_CONFIG;
}

export async function getServices() {
  try {
    const supabase = await createClient();
    const { data } = await (supabase.from('services') as AnyQuery)
      .select('*')
      .eq('is_active', true)
      .order('sort_order');

    if (data && data.length > 0) {
      return data.map((s: AnyQuery) => ({
        id: s.slug,
        title: s.title,
        description: s.description,
        image: s.image,
        startingPrice: s.starting_price,
      }));
    }
  } catch {}
  return SERVICES;
}

export async function getPackages() {
  try {
    const supabase = await createClient();
    const { data } = await (supabase.from('packages') as AnyQuery)
      .select('*')
      .eq('is_active', true)
      .order('sort_order');

    if (data && data.length > 0) {
      return data.map((p: AnyQuery) => ({
        name: p.name,
        service: p.service_label,
        price: p.price,
        features: p.features,
        popular: p.is_popular,
      }));
    }
  } catch {}
  return PACKAGES;
}

export async function getPortfolioImages() {
  try {
    const supabase = await createClient();
    const { data } = await (supabase.from('portfolio_images') as AnyQuery)
      .select('*')
      .order('sort_order');

    if (data && data.length > 0) {
      return data.map((img: AnyQuery) => ({
        src: img.src,
        alt: img.alt,
        category: img.category,
        width: img.width,
        height: img.height,
      }));
    }
  } catch {}
  return PORTFOLIO_IMAGES;
}

export async function getTestimonials() {
  try {
    const supabase = await createClient();
    const { data } = await (supabase.from('testimonials') as AnyQuery)
      .select('*')
      .order('created_at', { ascending: false });

    if (data && data.length > 0) {
      return data.map((t: AnyQuery) => ({
        name: t.name,
        role: t.role,
        content: t.content,
        image: t.image,
        rating: t.rating,
      }));
    }
  } catch {}
  return TESTIMONIALS;
}

export async function getBlogPosts(publishedOnly = true) {
  try {
    const supabase = await createClient();
    let query = (supabase.from('blog_posts') as AnyQuery)
      .select('*')
      .order('published_at', { ascending: false });

    if (publishedOnly) {
      query = query.eq('status', 'published');
    }

    const { data } = await query;

    if (data && data.length > 0) {
      return data.map((p: AnyQuery) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        image: p.image,
        date: p.published_at || p.created_at,
        category: p.category,
        tags: p.tags,
        readTime: p.read_time,
        content: p.content,
        status: p.status as string,
      }));
    }
  } catch {}
  return BLOG_POSTS.map((p) => ({ ...p, status: 'published' as const }));
}

export async function getBlogPost(slug: string) {
  try {
    const supabase = await createClient();
    const { data } = await (supabase.from('blog_posts') as AnyQuery)
      .select('*')
      .eq('slug', slug)
      .single();

    if (data) {
      return {
        slug: data.slug,
        title: data.title,
        excerpt: data.excerpt,
        image: data.image,
        date: data.published_at || data.created_at,
        category: data.category,
        tags: data.tags,
        readTime: data.read_time,
        content: data.content,
        status: data.status as string,
      };
    }
  } catch {}
  const fallback = BLOG_POSTS.find((p) => p.slug === slug);
  return fallback ? { ...fallback, status: 'published' as const } : null;
}

export async function getPrintProducts() {
  try {
    const supabase = await createClient();
    const { data: products } = await (supabase.from('print_products') as AnyQuery)
      .select('*, product_variants(*)')
      .eq('is_active', true)
      .order('sort_order');

    if (products && products.length > 0) {
      return products.map((p: AnyQuery) => ({
        id: p.slug,
        name: p.name,
        description: p.description,
        image: p.image,
        sizes: (p.product_variants || [])
          .sort((a: AnyQuery, b: AnyQuery) => a.sort_order - b.sort_order)
          .map((v: AnyQuery) => ({
            size: v.size,
            price: v.price,
          })),
      }));
    }
  } catch {}
  return PRINT_PRODUCTS;
}

export function getInstagramFeed() {
  return INSTAGRAM_FEED;
}

// ═══════════════════════════════════════════════
// ADMIN — Raw Supabase access for CRUD
// ═══════════════════════════════════════════════

export async function getAdminStats() {
  try {
    const supabase = await createClient();
    const [bookings, inquiries, posts, images] = await Promise.all([
      (supabase.from('bookings') as AnyQuery).select('id, status, created_at', { count: 'exact' }),
      (supabase.from('inquiries') as AnyQuery).select('id, status', { count: 'exact' }),
      (supabase.from('blog_posts') as AnyQuery).select('id, status', { count: 'exact' }),
      (supabase.from('portfolio_images') as AnyQuery).select('id', { count: 'exact' }),
    ]);

    const newBookings = bookings.data?.filter((b: AnyQuery) => b.status === 'inquiry').length || 0;
    const newInquiries = inquiries.data?.filter((i: AnyQuery) => i.status === 'new').length || 0;

    return {
      totalBookings: bookings.count || 0,
      newBookings,
      totalInquiries: inquiries.count || 0,
      newInquiries,
      totalPosts: posts.count || 0,
      publishedPosts: posts.data?.filter((p: AnyQuery) => p.status === 'published').length || 0,
      totalImages: images.count || 0,
    };
  } catch {
    return {
      totalBookings: 0,
      newBookings: 0,
      totalInquiries: 0,
      newInquiries: 0,
      totalPosts: 0,
      publishedPosts: 0,
      totalImages: 0,
    };
  }
}

export async function getBookings() {
  try {
    const supabase = await createClient();
    const { data } = await (supabase.from('bookings') as AnyQuery)
      .select('*')
      .order('created_at', { ascending: false });
    return data || [];
  } catch {
    return [];
  }
}

export async function getInquiries() {
  try {
    const supabase = await createClient();
    const { data } = await (supabase.from('inquiries') as AnyQuery)
      .select('*')
      .order('created_at', { ascending: false });
    return data || [];
  } catch {
    return [];
  }
}
