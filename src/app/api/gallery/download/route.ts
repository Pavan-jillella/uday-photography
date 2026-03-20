import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyQuery = any;

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const galleryId = searchParams.get('gallery_id');
    const photoId = searchParams.get('photo_id');

    if (!galleryId) {
      return NextResponse.json({ error: 'Missing gallery_id' }, { status: 400 });
    }

    // Single photo download
    if (photoId) {
      const { data: photo } = await (supabase.from('gallery_photos') as AnyQuery)
        .select('storage_path, original_filename')
        .eq('id', photoId)
        .eq('gallery_id', galleryId)
        .single();

      if (!photo) {
        return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
      }

      // Get signed URL (valid for 60 seconds)
      const { data: signedUrl } = await supabase.storage
        .from('gallery-photos')
        .createSignedUrl(photo.storage_path, 60);

      if (!signedUrl) {
        return NextResponse.json({ error: 'Could not generate download URL' }, { status: 500 });
      }

      // Log activity
      const clientId = searchParams.get('client') || 'anonymous';
      await (supabase.from('gallery_activity') as AnyQuery).insert({
        gallery_id: galleryId,
        action: 'downloaded',
        photo_id: photoId,
        client_identifier: clientId,
      });

      return NextResponse.json({ url: signedUrl.signedUrl, filename: photo.original_filename });
    }

    // Bulk download — generate signed URLs for all photos
    const { data: photos } = await (supabase.from('gallery_photos') as AnyQuery)
      .select('id, storage_path, original_filename')
      .eq('gallery_id', galleryId)
      .order('sort_order');

    if (!photos || photos.length === 0) {
      return NextResponse.json({ error: 'No photos found' }, { status: 404 });
    }

    // For bulk downloads, return signed URLs (client creates zip or downloads individually)
    const urls = [];
    for (const photo of photos) {
      const { data: signedUrl } = await supabase.storage
        .from('gallery-photos')
        .createSignedUrl(photo.storage_path, 3600); // 1 hour for bulk

      if (signedUrl) {
        urls.push({
          id: photo.id,
          url: signedUrl.signedUrl,
          filename: photo.original_filename,
        });
      }
    }

    // Log bulk download activity
    const clientId = searchParams.get('client') || 'anonymous';
    await (supabase.from('gallery_activity') as AnyQuery).insert({
      gallery_id: galleryId,
      action: 'downloaded_all',
      client_identifier: clientId,
    });

    return NextResponse.json({ photos: urls, count: urls.length });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Download failed' },
      { status: 500 }
    );
  }
}
