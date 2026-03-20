-- ═══════════════════════════════════════════════════════════════
-- UDAY Photography SaaS — Phase 2: Gallery Delivery System
-- ═══════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════
-- GALLERIES — The core delivery unit
-- ═══════════════════════════════════════════════════════════════
create table public.galleries (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  cover_image text,
  client_name text not null default '',
  client_email text not null default '',
  password text,                              -- plain-text gallery password (hashed in app layer for production)
  status text not null default 'draft' check (status in ('draft', 'published', 'delivered', 'archived')),
  event_date date,
  expires_at timestamptz,                     -- auto-expire access
  allow_downloads boolean not null default true,
  allow_favorites boolean not null default true,
  photo_count integer not null default 0,     -- denormalized for fast display
  total_size_bytes bigint not null default 0, -- denormalized for storage tracking
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_galleries_slug on public.galleries(slug);
create index idx_galleries_status on public.galleries(status);
create index idx_galleries_client_email on public.galleries(client_email);

alter table public.galleries enable row level security;
-- Public can read published/delivered galleries (password check happens in app)
create policy "Anyone can read published galleries" on public.galleries
  for select using (status in ('published', 'delivered'));
-- Authenticated admin can do everything
create policy "Auth can manage galleries" on public.galleries
  for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- GALLERY PHOTOS — Individual images in a gallery
-- ═══════════════════════════════════════════════════════════════
create table public.gallery_photos (
  id uuid primary key default uuid_generate_v4(),
  gallery_id uuid not null references public.galleries(id) on delete cascade,
  storage_path text not null,                 -- Supabase Storage path: galleries/{gallery_id}/{filename}
  thumbnail_path text,                        -- optimized thumbnail path
  original_filename text not null default '',
  file_size integer not null default 0,       -- bytes
  width integer not null default 0,
  height integer not null default 0,
  blurhash text,                              -- instant placeholder
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_gallery_photos_gallery on public.gallery_photos(gallery_id);
create index idx_gallery_photos_sort on public.gallery_photos(gallery_id, sort_order);

alter table public.gallery_photos enable row level security;
-- Public can read photos from published galleries
create policy "Anyone can read gallery photos" on public.gallery_photos
  for select using (
    exists (
      select 1 from public.galleries g
      where g.id = gallery_photos.gallery_id
      and g.status in ('published', 'delivered')
    )
  );
-- Authenticated admin can do everything
create policy "Auth can manage gallery photos" on public.gallery_photos
  for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- GALLERY FAVORITES — Client selections
-- ═══════════════════════════════════════════════════════════════
create table public.gallery_favorites (
  id uuid primary key default uuid_generate_v4(),
  gallery_id uuid not null references public.galleries(id) on delete cascade,
  photo_id uuid not null references public.gallery_photos(id) on delete cascade,
  client_identifier text not null default '', -- email or session identifier
  created_at timestamptz not null default now(),
  unique(gallery_id, photo_id, client_identifier)
);

create index idx_favorites_gallery on public.gallery_favorites(gallery_id);
create index idx_favorites_client on public.gallery_favorites(gallery_id, client_identifier);

alter table public.gallery_favorites enable row level security;
-- Anyone can insert/read/delete favorites (client-side, no auth required)
create policy "Anyone can manage favorites" on public.gallery_favorites
  for all using (true) with check (true);

-- ═══════════════════════════════════════════════════════════════
-- GALLERY ACTIVITY LOG — Track client engagement
-- ═══════════════════════════════════════════════════════════════
create table public.gallery_activity (
  id uuid primary key default uuid_generate_v4(),
  gallery_id uuid not null references public.galleries(id) on delete cascade,
  action text not null check (action in ('viewed', 'favorited', 'unfavorited', 'downloaded', 'downloaded_all')),
  photo_id uuid references public.gallery_photos(id) on delete set null,
  client_identifier text not null default '',
  ip_address text,
  created_at timestamptz not null default now()
);

create index idx_activity_gallery on public.gallery_activity(gallery_id);
create index idx_activity_created on public.gallery_activity(gallery_id, created_at desc);

alter table public.gallery_activity enable row level security;
-- Anyone can insert activity (client-side tracking)
create policy "Anyone can log activity" on public.gallery_activity
  for insert with check (true);
-- Only authenticated can read activity
create policy "Auth can read activity" on public.gallery_activity
  for select using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- TRIGGERS — Keep denormalized counts in sync
-- ═══════════════════════════════════════════════════════════════

-- Update gallery photo_count and total_size_bytes on photo insert/delete
create or replace function public.update_gallery_photo_stats()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.galleries
    set photo_count = photo_count + 1,
        total_size_bytes = total_size_bytes + NEW.file_size,
        updated_at = now()
    where id = NEW.gallery_id;
    return NEW;
  elsif TG_OP = 'DELETE' then
    update public.galleries
    set photo_count = photo_count - 1,
        total_size_bytes = total_size_bytes - OLD.file_size,
        updated_at = now()
    where id = OLD.gallery_id;
    return OLD;
  end if;
  return null;
end;
$$ language plpgsql;

create trigger on_gallery_photo_insert
  after insert on public.gallery_photos
  for each row execute function public.update_gallery_photo_stats();

create trigger on_gallery_photo_delete
  after delete on public.gallery_photos
  for each row execute function public.update_gallery_photo_stats();

-- Updated_at trigger for galleries
create trigger on_galleries_update before update on public.galleries
  for each row execute function public.handle_updated_at();

-- ═══════════════════════════════════════════════════════════════
-- STORAGE BUCKET CONFIG (run in Supabase Dashboard > Storage)
-- ═══════════════════════════════════════════════════════════════
-- Create bucket: 'gallery-photos' (public: false)
-- Policy: Authenticated users can upload/delete
-- Policy: Anyone can read (download links are signed URLs)
--
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('gallery-photos', 'gallery-photos', false);
