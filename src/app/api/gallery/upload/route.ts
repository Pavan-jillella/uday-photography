import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import sharp from 'sharp';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyQuery = any;

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
const THUMB_WIDTH = 800;
const THUMB_QUALITY = 80;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Auth check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const galleryId = formData.get('gallery_id') as string;
    const files = formData.getAll('files') as File[];

    if (!galleryId || files.length === 0) {
      return NextResponse.json({ error: 'Missing gallery_id or files' }, { status: 400 });
    }

    const results = [];
    const errors = [];

    for (const file of files) {
      try {
        // Validate
        if (!ALLOWED_TYPES.includes(file.type)) {
          errors.push({ file: file.name, error: 'Unsupported file type' });
          continue;
        }
        if (file.size > MAX_FILE_SIZE) {
          errors.push({ file: file.name, error: 'File too large (max 50MB)' });
          continue;
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        // Get image metadata
        const metadata = await sharp(buffer).metadata();
        const width = metadata.width || 0;
        const height = metadata.height || 0;

        // Generate optimized thumbnail (WebP for smaller size)
        const thumbnailBuffer = await sharp(buffer)
          .resize(THUMB_WIDTH, undefined, { withoutEnlargement: true })
          .webp({ quality: THUMB_QUALITY })
          .toBuffer();

        // Generate blurhash-like tiny placeholder (4x3 pixels as base64)
        const placeholderBuffer = await sharp(buffer)
          .resize(4, 3, { fit: 'cover' })
          .toBuffer();
        const blurhash = `data:image/png;base64,${placeholderBuffer.toString('base64')}`;

        // Generate unique filename
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const originalPath = `galleries/${galleryId}/${timestamp}_${safeName}`;
        const thumbPath = `galleries/${galleryId}/thumbs/${timestamp}_${safeName.replace(/\.[^.]+$/, '.webp')}`;

        // Upload original to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('gallery-photos')
          .upload(originalPath, buffer, {
            contentType: file.type,
            cacheControl: '31536000', // 1 year cache
          });

        if (uploadError) {
          errors.push({ file: file.name, error: uploadError.message });
          continue;
        }

        // Upload thumbnail
        const { error: thumbError } = await supabase.storage
          .from('gallery-photos')
          .upload(thumbPath, thumbnailBuffer, {
            contentType: 'image/webp',
            cacheControl: '31536000',
          });

        if (thumbError) {
          // Thumbnail failed but original uploaded — continue
          console.error('Thumbnail upload failed:', thumbError.message);
        }

        // Get current max sort_order for this gallery
        const { data: maxSort } = await (supabase.from('gallery_photos') as AnyQuery)
          .select('sort_order')
          .eq('gallery_id', galleryId)
          .order('sort_order', { ascending: false })
          .limit(1)
          .single();

        const nextSort = (maxSort?.sort_order || 0) + 1;

        // Insert photo record
        const { data: photo, error: insertError } = await (supabase.from('gallery_photos') as AnyQuery)
          .insert({
            gallery_id: galleryId,
            storage_path: originalPath,
            thumbnail_path: thumbError ? null : thumbPath,
            original_filename: file.name,
            file_size: file.size,
            width,
            height,
            blurhash,
            sort_order: nextSort,
          })
          .select()
          .single();

        if (insertError) {
          errors.push({ file: file.name, error: insertError.message });
          continue;
        }

        results.push({
          id: photo.id,
          filename: file.name,
          width,
          height,
          size: file.size,
        });
      } catch (err) {
        errors.push({
          file: file.name,
          error: err instanceof Error ? err.message : 'Processing failed',
        });
      }
    }

    return NextResponse.json({
      uploaded: results.length,
      failed: errors.length,
      results,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
