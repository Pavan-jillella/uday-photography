'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

// Helper to get an untyped supabase client for mutations
// (Supabase type inference can be brittle with manual Database types)
async function getSupabase() {
  return await createClient() as ReturnType<typeof createClient> extends Promise<infer T> ? T : never;
}

// ═══════════════════════════════════════════════
// AUTH ACTIONS
// ═══════════════════════════════════════════════

export async function login(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const redirectTo = formData.get('redirect') as string;

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect(redirectTo || '/admin');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}

// ═══════════════════════════════════════════════
// CONTACT / INQUIRY ACTIONS
// ═══════════════════════════════════════════════

export async function submitInquiry(formData: FormData) {
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('inquiries') as any).insert({
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    phone: (formData.get('phone') as string) || '',
    subject: formData.get('subject') as string,
    message: formData.get('message') as string,
    status: 'new',
  });

  if (error) {
    return { error: 'Failed to send message. Please try again.' };
  }

  return { success: true };
}

export async function subscribeNewsletter(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get('email') as string;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('newsletter_subscribers') as any)
    .upsert({ email }, { onConflict: 'email' });

  if (error) {
    return { error: 'Failed to subscribe. Please try again.' };
  }

  return { success: true };
}

// ═══════════════════════════════════════════════
// BOOKING ACTIONS
// ═══════════════════════════════════════════════

export async function submitBooking(data: {
  service: string;
  date: string;
  timeSlot: string;
  package: string;
  name: string;
  email: string;
  phone: string;
  eventLocation: string;
  budget: string;
  notes: string;
}) {
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: booking, error } = await (supabase.from('bookings') as any)
    .insert({
      service: data.service,
      date: data.date,
      time_slot: data.timeSlot,
      package_name: data.package,
      name: data.name,
      email: data.email,
      phone: data.phone,
      event_location: data.eventLocation,
      budget: data.budget,
      notes: data.notes,
      status: 'inquiry',
    })
    .select('id')
    .single();

  if (error) {
    return { error: 'Failed to submit booking. Please try again.', success: false };
  }

  return { success: true, bookingId: booking?.id };
}

// ═══════════════════════════════════════════════
// ADMIN ACTIONS
// ═══════════════════════════════════════════════

export async function updateSiteSettings(formData: FormData) {
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: existing } = await (supabase.from('site_settings') as any)
    .select('id')
    .single();

  if (!existing) return { error: 'Settings not found' };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('site_settings') as any)
    .update({
      name: formData.get('name') as string,
      tagline: formData.get('tagline') as string,
      description: formData.get('description') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
      instagram: formData.get('instagram') as string,
      facebook: formData.get('facebook') as string,
      pinterest: formData.get('pinterest') as string,
      youtube: formData.get('youtube') as string,
    })
    .eq('id', existing.id);

  if (error) return { error: error.message };

  revalidatePath('/', 'layout');
  return { success: true };
}

export async function updateBookingStatus(id: string, status: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('bookings') as any)
    .update({ status })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/bookings');
  return { success: true };
}

export async function updateInquiryStatus(id: string, status: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('inquiries') as any)
    .update({ status })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/inquiries');
  return { success: true };
}

export async function deleteBlogPost(id: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('blog_posts') as any).delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/blog');
  revalidatePath('/blog');
  return { success: true };
}

export async function upsertBlogPost(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string | null;
  const tagsRaw = formData.get('tags') as string;

  const postData = {
    title: formData.get('title') as string,
    slug: formData.get('slug') as string,
    excerpt: formData.get('excerpt') as string,
    content: formData.get('content') as string,
    image: formData.get('image') as string,
    category: formData.get('category') as string,
    tags: tagsRaw.split(',').map((t) => t.trim()).filter(Boolean),
    read_time: formData.get('read_time') as string,
    status: formData.get('status') as string,
    published_at: formData.get('status') === 'published' ? new Date().toISOString() : null,
  };

  if (id) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('blog_posts') as any).update(postData).eq('id', id);
    if (error) return { error: error.message };
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('blog_posts') as any).insert(postData);
    if (error) return { error: error.message };
  }

  revalidatePath('/admin/blog');
  revalidatePath('/blog');
  return { success: true };
}

export async function upsertService(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string | null;

  const serviceData = {
    title: formData.get('title') as string,
    slug: formData.get('slug') as string,
    description: formData.get('description') as string,
    image: formData.get('image') as string,
    starting_price: parseInt(formData.get('starting_price') as string, 10),
    sort_order: parseInt(formData.get('sort_order') as string, 10) || 0,
    is_active: formData.get('is_active') === 'true',
  };

  if (id) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('services') as any).update(serviceData).eq('id', id);
    if (error) return { error: error.message };
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('services') as any).insert(serviceData);
    if (error) return { error: error.message };
  }

  revalidatePath('/admin/services');
  revalidatePath('/services');
  revalidatePath('/');
  return { success: true };
}

export async function deleteService(id: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('services') as any).delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/services');
  revalidatePath('/services');
  return { success: true };
}

export async function upsertTestimonial(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string | null;

  const testimonialData = {
    name: formData.get('name') as string,
    role: formData.get('role') as string,
    content: formData.get('content') as string,
    image: formData.get('image') as string,
    rating: parseInt(formData.get('rating') as string, 10),
    is_featured: formData.get('is_featured') === 'true',
  };

  if (id) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('testimonials') as any).update(testimonialData).eq('id', id);
    if (error) return { error: error.message };
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('testimonials') as any).insert(testimonialData);
    if (error) return { error: error.message };
  }

  revalidatePath('/admin/testimonials');
  revalidatePath('/');
  return { success: true };
}

export async function deleteTestimonial(id: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('testimonials') as any).delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/testimonials');
  revalidatePath('/');
  return { success: true };
}

export async function upsertPortfolioImage(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string | null;

  const imageData = {
    src: formData.get('src') as string,
    alt: formData.get('alt') as string,
    category: formData.get('category') as string,
    width: parseInt(formData.get('width') as string, 10) || 800,
    height: parseInt(formData.get('height') as string, 10) || 600,
    sort_order: parseInt(formData.get('sort_order') as string, 10) || 0,
    is_featured: formData.get('is_featured') === 'true',
  };

  if (id) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('portfolio_images') as any).update(imageData).eq('id', id);
    if (error) return { error: error.message };
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('portfolio_images') as any).insert(imageData);
    if (error) return { error: error.message };
  }

  revalidatePath('/admin/portfolio');
  revalidatePath('/portfolio');
  revalidatePath('/');
  return { success: true };
}

export async function deletePortfolioImage(id: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('portfolio_images') as any).delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/portfolio');
  revalidatePath('/portfolio');
  return { success: true };
}

export async function deletePackage(id: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('packages') as any).delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/packages');
  revalidatePath('/services');
  revalidatePath('/');
  return { success: true };
}

// ═══════════════════════════════════════════════
// GALLERY ACTIONS
// ═══════════════════════════════════════════════

export async function createGallery(formData: FormData) {
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from('galleries') as any)
    .insert({
      title: formData.get('title') as string,
      slug: formData.get('slug') as string,
      description: (formData.get('description') as string) || '',
      client_name: formData.get('client_name') as string,
      client_email: formData.get('client_email') as string,
      password: (formData.get('password') as string) || null,
      event_date: (formData.get('event_date') as string) || null,
      allow_downloads: formData.get('allow_downloads') !== 'false',
      allow_favorites: formData.get('allow_favorites') !== 'false',
      status: 'draft',
    })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath('/admin/galleries');
  return { success: true, galleryId: data.id };
}

export async function updateGallery(formData: FormData) {
  const supabase = await createClient();
  const id = formData.get('id') as string;

  const updateData: Record<string, unknown> = {
    title: formData.get('title') as string,
    slug: formData.get('slug') as string,
    description: (formData.get('description') as string) || '',
    client_name: formData.get('client_name') as string,
    client_email: formData.get('client_email') as string,
    password: (formData.get('password') as string) || null,
    event_date: (formData.get('event_date') as string) || null,
    allow_downloads: formData.get('allow_downloads') !== 'false',
    allow_favorites: formData.get('allow_favorites') !== 'false',
  };

  const status = formData.get('status') as string;
  if (status) {
    updateData.status = status;
  }

  const coverImage = formData.get('cover_image') as string;
  if (coverImage) {
    updateData.cover_image = coverImage;
  }

  const expiresAt = formData.get('expires_at') as string;
  if (expiresAt) {
    updateData.expires_at = expiresAt;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('galleries') as any)
    .update(updateData)
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/galleries');
  return { success: true };
}

export async function updateGalleryStatus(id: string, status: string) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('galleries') as any)
    .update({ status })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/galleries');
  return { success: true };
}

export async function deleteGallery(id: string) {
  const supabase = await createClient();

  // Delete all photos from storage first
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: photos } = await (supabase.from('gallery_photos') as any)
    .select('storage_path, thumbnail_path')
    .eq('gallery_id', id);

  if (photos && photos.length > 0) {
    const paths = photos.flatMap((p: { storage_path: string; thumbnail_path: string | null }) =>
      [p.storage_path, p.thumbnail_path].filter(Boolean) as string[]
    );
    if (paths.length > 0) {
      await supabase.storage.from('gallery-photos').remove(paths);
    }
  }

  // Delete gallery (cascade deletes photos, favorites, activity)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('galleries') as any).delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/galleries');
  return { success: true };
}

export async function deleteGalleryPhoto(photoId: string, galleryId: string) {
  const supabase = await createClient();

  // Get paths first
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: photo } = await (supabase.from('gallery_photos') as any)
    .select('storage_path, thumbnail_path')
    .eq('id', photoId)
    .single();

  if (photo) {
    const paths = [photo.storage_path, photo.thumbnail_path].filter(Boolean) as string[];
    if (paths.length > 0) {
      await supabase.storage.from('gallery-photos').remove(paths);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('gallery_photos') as any)
    .delete()
    .eq('id', photoId);

  if (error) return { error: error.message };

  revalidatePath(`/admin/galleries`);
  return { success: true };
}

export async function toggleFavorite(
  galleryId: string,
  photoId: string,
  clientIdentifier: string,
  isFavorited: boolean
) {
  const supabase = await createClient();

  if (isFavorited) {
    // Remove favorite
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_favorites') as any)
      .delete()
      .eq('gallery_id', galleryId)
      .eq('photo_id', photoId)
      .eq('client_identifier', clientIdentifier);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_activity') as any).insert({
      gallery_id: galleryId,
      action: 'unfavorited',
      photo_id: photoId,
      client_identifier: clientIdentifier,
    });
  } else {
    // Add favorite
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_favorites') as any).insert({
      gallery_id: galleryId,
      photo_id: photoId,
      client_identifier: clientIdentifier,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('gallery_activity') as any).insert({
      gallery_id: galleryId,
      action: 'favorited',
      photo_id: photoId,
      client_identifier: clientIdentifier,
    });
  }

  return { success: true };
}
