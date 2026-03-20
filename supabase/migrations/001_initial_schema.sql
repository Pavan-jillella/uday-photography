-- ═══════════════════════════════════════════════════════════════
-- UDAY Photography SaaS — Database Schema
-- Phase 1: Core tables, RLS policies, seed data
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ═══════════════════════════════════════════════════════════════
-- SITE SETTINGS (single-row config table)
-- ═══════════════════════════════════════════════════════════════
create table public.site_settings (
  id uuid primary key default uuid_generate_v4(),
  name text not null default 'UDAY',
  tagline text not null default '',
  description text not null default '',
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  instagram text not null default '',
  facebook text not null default '',
  pinterest text not null default '',
  youtube text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
create policy "Anyone can read site settings" on public.site_settings for select using (true);
create policy "Authenticated users can update site settings" on public.site_settings for update using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- SERVICES
-- ═══════════════════════════════════════════════════════════════
create table public.services (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  image text not null default '',
  starting_price integer not null default 0,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.services enable row level security;
create policy "Anyone can read active services" on public.services for select using (true);
create policy "Auth can manage services" on public.services for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- PACKAGES
-- ═══════════════════════════════════════════════════════════════
create table public.packages (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid references public.services(id) on delete cascade,
  name text not null,
  service_label text not null default '',
  price integer not null default 0,
  features text[] not null default '{}',
  is_popular boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.packages enable row level security;
create policy "Anyone can read active packages" on public.packages for select using (true);
create policy "Auth can manage packages" on public.packages for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- PORTFOLIO IMAGES
-- ═══════════════════════════════════════════════════════════════
create table public.portfolio_images (
  id uuid primary key default uuid_generate_v4(),
  src text not null,
  alt text not null default '',
  category text not null default 'Uncategorized',
  width integer not null default 800,
  height integer not null default 600,
  sort_order integer not null default 0,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.portfolio_images enable row level security;
create policy "Anyone can read portfolio images" on public.portfolio_images for select using (true);
create policy "Auth can manage portfolio images" on public.portfolio_images for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- TESTIMONIALS
-- ═══════════════════════════════════════════════════════════════
create table public.testimonials (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  role text not null default '',
  content text not null,
  image text not null default '',
  rating integer not null default 5 check (rating between 1 and 5),
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;
create policy "Anyone can read testimonials" on public.testimonials for select using (true);
create policy "Auth can manage testimonials" on public.testimonials for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- BLOG POSTS
-- ═══════════════════════════════════════════════════════════════
create table public.blog_posts (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  image text not null default '',
  category text not null default '',
  tags text[] not null default '{}',
  read_time text not null default '5 min read',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.blog_posts enable row level security;
create policy "Anyone can read published posts" on public.blog_posts for select using (true);
create policy "Auth can manage blog posts" on public.blog_posts for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- BOOKINGS
-- ═══════════════════════════════════════════════════════════════
create table public.bookings (
  id uuid primary key default uuid_generate_v4(),
  service text not null default '',
  date text not null default '',
  time_slot text not null default '',
  package_name text not null default '',
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  event_location text not null default '',
  budget text not null default '',
  notes text not null default '',
  status text not null default 'inquiry' check (status in ('inquiry', 'confirmed', 'deposit_paid', 'completed', 'cancelled')),
  total_amount integer,
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;
create policy "Anyone can create bookings" on public.bookings for insert with check (true);
create policy "Auth can read all bookings" on public.bookings for select using (auth.role() = 'authenticated');
create policy "Auth can update bookings" on public.bookings for update using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- INQUIRIES (contact form)
-- ═══════════════════════════════════════════════════════════════
create table public.inquiries (
  id uuid primary key default uuid_generate_v4(),
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  subject text not null default '',
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'responded', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;
create policy "Anyone can create inquiries" on public.inquiries for insert with check (true);
create policy "Auth can read all inquiries" on public.inquiries for select using (auth.role() = 'authenticated');
create policy "Auth can update inquiries" on public.inquiries for update using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- PRINT PRODUCTS
-- ═══════════════════════════════════════════════════════════════
create table public.print_products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.print_products enable row level security;
create policy "Anyone can read active products" on public.print_products for select using (true);
create policy "Auth can manage products" on public.print_products for all using (auth.role() = 'authenticated');

create table public.product_variants (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references public.print_products(id) on delete cascade,
  size text not null,
  price integer not null default 0,
  sort_order integer not null default 0
);

alter table public.product_variants enable row level security;
create policy "Anyone can read variants" on public.product_variants for select using (true);
create policy "Auth can manage variants" on public.product_variants for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- NEWSLETTER SUBSCRIBERS
-- ═══════════════════════════════════════════════════════════════
create table public.newsletter_subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;
create policy "Anyone can subscribe" on public.newsletter_subscribers for insert with check (true);
create policy "Auth can read subscribers" on public.newsletter_subscribers for select using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- SEED DATA — Migrate from constants.ts
-- ═══════════════════════════════════════════════════════════════

-- Site Settings
insert into public.site_settings (name, tagline, description, email, phone, address, instagram, facebook, pinterest, youtube)
values (
  'UDAY',
  'Capturing timeless love stories.',
  'Premium cinematic photography for weddings, engagements, portraits, and events.',
  'hello@udayphotography.com',
  '+1 (555) 123-4567',
  '1234 Studio Avenue, Richmond, Virginia 23220',
  'https://instagram.com/udayphotography',
  'https://facebook.com/udayphotography',
  'https://pinterest.com/udayphotography',
  'https://youtube.com/@udayphotography'
);

-- Services
insert into public.services (title, slug, description, image, starting_price, sort_order) values
('Wedding Photography', 'wedding', 'Your love story deserves to be told with cinematic elegance. Every stolen glance, every tear of joy — preserved forever.', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80', 2500, 1),
('Engagement Shoots', 'engagement', 'Celebrate the beginning of your forever with a session that captures the raw emotion and excitement of this beautiful chapter.', 'https://images.unsplash.com/photo-1529636798458-92182e662485?w=800&q=80', 800, 2),
('Portrait Photography', 'portrait', 'Reveal the authentic you. Our portrait sessions are designed to capture your essence in its most powerful and vulnerable form.', 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80', 500, 3),
('Event Photography', 'event', 'From corporate galas to milestone celebrations, we document the energy, connections, and unforgettable moments.', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80', 1200, 4),
('Commercial Photography', 'commercial', 'Elevate your brand with imagery that speaks volumes. We create visual stories that resonate with your audience.', 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&q=80', 1500, 5);

-- Packages (link to services by slug lookup)
insert into public.packages (service_id, name, service_label, price, features, is_popular, sort_order) values
((select id from public.services where slug = 'wedding'), 'Silver', 'Wedding Photography', 2500, ARRAY['6 hours coverage', '1 photographer', '400+ edited photos', 'Online gallery delivery', 'Engagement mini-session'], false, 1),
((select id from public.services where slug = 'wedding'), 'Gold', 'Wedding Photography', 4500, ARRAY['8 hours coverage', '2 photographers', '800+ edited photos', 'Online gallery delivery', 'Highlight video', 'Engagement session', 'Premium album (30 pages)'], true, 2),
((select id from public.services where slug = 'wedding'), 'Platinum', 'Wedding Photography', 7000, ARRAY['12 hours coverage', '2 photographers + assistant', '1200+ edited photos', 'Online gallery delivery', 'Cinematic highlight film', 'Full engagement session', 'Luxury album (50 pages)', 'Canvas wall art (24x36)', 'Same-day photo preview'], false, 3),
((select id from public.services where slug = 'portrait'), 'Essential', 'Portrait Photography', 500, ARRAY['1 hour session', '1 location', '30+ edited photos', 'Online gallery delivery'], false, 4),
((select id from public.services where slug = 'portrait'), 'Premium', 'Portrait Photography', 900, ARRAY['2 hour session', '2 locations', '60+ edited photos', 'Online gallery delivery', 'Professional hair & makeup', '5 fine art prints'], true, 5),
((select id from public.services where slug = 'engagement'), 'Classic', 'Engagement Shoots', 800, ARRAY['1.5 hour session', '1 location', '50+ edited photos', 'Online gallery delivery', 'Save-the-date designs'], false, 6),
((select id from public.services where slug = 'engagement'), 'Signature', 'Engagement Shoots', 1400, ARRAY['3 hour session', '2 locations', '100+ edited photos', 'Online gallery delivery', 'Save-the-date designs', 'Outfit change', 'Fine art prints (10)'], true, 7);

-- Portfolio Images
insert into public.portfolio_images (src, alt, category, width, height, sort_order, is_featured) values
('https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80', 'Wedding ceremony', 'Weddings', 800, 1200, 1, true),
('https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800&q=80', 'Bride portrait', 'Weddings', 800, 600, 2, true),
('https://images.unsplash.com/photo-1529636798458-92182e662485?w=800&q=80', 'Engagement couple', 'Engagement', 800, 1000, 3, true),
('https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80', 'Portrait beauty', 'Portrait', 800, 1200, 4, true),
('https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80', 'Wedding dance', 'Weddings', 800, 600, 5, true),
('https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80', 'Wedding rings', 'Weddings', 800, 800, 6, true),
('https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&q=80', 'Fashion portrait', 'Fashion', 800, 1200, 7, false),
('https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80', 'Fashion editorial', 'Fashion', 800, 600, 8, false),
('https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&q=80', 'Commercial product', 'Commercial', 800, 800, 9, false),
('https://images.unsplash.com/photo-1502635385003-ee1e6a1a742d?w=800&q=80', 'Travel landscape', 'Travel', 800, 600, 10, false),
('https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80', 'Engagement session', 'Engagement', 800, 1000, 11, false),
('https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80', 'Portrait headshot', 'Portrait', 800, 1200, 12, false),
('https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&q=80', 'Wedding couple outdoor', 'Weddings', 800, 600, 13, false),
('https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=800&q=80', 'Travel adventure', 'Travel', 800, 800, 14, false),
('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', 'Fashion street', 'Fashion', 800, 1200, 15, false),
('https://images.unsplash.com/photo-1460978812857-470ed1c77af0?w=800&q=80', 'Commercial branding', 'Commercial', 800, 600, 16, false),
('https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=800&q=80', 'Couple sunset', 'Engagement', 800, 1000, 17, false),
('https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&q=80', 'Portrait natural light', 'Portrait', 800, 1200, 18, false);

-- Testimonials
insert into public.testimonials (name, role, content, image, rating, is_featured) values
('Sarah & Michael', 'Wedding Couple', 'Uday captured our wedding day with such artistry and emotion. Every photo tells a story we''ll cherish forever. The images brought tears to our eyes — they were more beautiful than we could have ever imagined.', 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&q=80', 5, true),
('Jessica Thompson', 'Engagement Session', 'Working with Uday was an absolute dream. He made us feel so comfortable and natural in front of the camera. The photos turned out stunning — we couldn''t stop smiling looking through them.', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80', 5, true),
('David & Emma', 'Wedding Couple', 'From the first meeting to the final delivery, the experience was exceptional. Uday has a rare gift for finding beauty in genuine moments. Our wedding album is a masterpiece.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80', 5, true),
('Priya Sharma', 'Portrait Session', 'I''ve never felt so confident and beautiful in photos before. Uday''s direction was subtle yet powerful. He captures not just how you look, but how you feel. Truly an artist.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80', 5, true),
('Robert & Lisa Chen', 'Wedding Couple', 'We flew Uday in for our destination wedding and it was worth every penny. His work is on another level. The cinematic quality of our photos left our guests in awe.', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80', 5, true);

-- Blog Posts
insert into public.blog_posts (slug, title, excerpt, content, image, category, tags, read_time, status, published_at) values
('best-wedding-venues-virginia', 'Best Wedding Venues in Virginia', 'Discover the most stunning and romantic wedding venues across Virginia, from historic estates to modern industrial spaces.', E'Virginia is home to some of the most breathtaking wedding venues in the country. From the rolling hills of the Blue Ridge Mountains to the historic charm of Richmond, there''s a perfect setting for every couple''s dream day.\n\n## 1. The Estate at River Run\n\nNestled along the James River, this estate offers panoramic views, a grand ballroom, and acres of manicured gardens perfect for outdoor ceremonies.\n\n## 2. Pippin Hill Farm & Vineyards\n\nLocated in the heart of Virginia wine country, Pippin Hill combines rustic elegance with stunning mountain views. The venue offers both indoor and outdoor spaces.\n\n## 3. The Historic Post Office\n\nFor couples seeking an urban-chic vibe, this beautifully restored post office in downtown Richmond offers soaring ceilings, original marble floors, and industrial-meets-elegant decor.\n\n## 4. Mount Ida Farm\n\nA 600-acre working farm with panoramic Blue Ridge views. The venue features a modern barn, a lakeside ceremony site, and luxurious bridal suites.\n\n## Tips for Choosing Your Venue\n\n- Visit during the season of your wedding\n- Ask about backup plans for weather\n- Consider your guest count carefully\n- Don''t forget about parking and accessibility', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80', 'Wedding Planning', ARRAY['weddings', 'venues', 'virginia'], '8 min read', 'published', '2026-02-15T00:00:00Z'),
('prepare-engagement-shoot', 'How to Prepare for an Engagement Shoot', 'Everything you need to know to feel confident, look amazing, and get the most out of your engagement photography session.', E'Your engagement session is one of the most exciting milestones on the journey to your wedding day. Here''s how to make the most of it.\n\n## Choose Your Outfits Wisely\n\nSelect outfits that make you feel confident and beautiful. Coordinate colors without matching exactly. Solid colors and timeless styles photograph best.\n\n## Location Matters\n\nThink about places that are meaningful to your relationship — where you had your first date, your favorite park, or a spot that reflects your personality as a couple.\n\n## Timing Is Everything\n\nThe golden hour (the hour before sunset) provides the most flattering, romantic lighting. Schedule your session accordingly.\n\n## Relax and Be Yourselves\n\nThe best engagement photos capture genuine connection. Don''t worry about posing perfectly — focus on each other and let the photographer guide you.\n\n## What to Bring\n\n- A change of outfit\n- Touch-up makeup\n- Comfortable shoes for walking\n- Props that tell your story (a meaningful book, your pet, etc.)', 'https://images.unsplash.com/photo-1529636798458-92182e662485?w=800&q=80', 'Tips & Guides', ARRAY['engagement', 'photography tips', 'preparation'], '6 min read', 'published', '2026-01-28T00:00:00Z'),
('top-photography-poses-couples', 'Top Photography Poses for Couples', 'From classic embrace to candid moments, discover the most stunning poses that bring out genuine emotion and connection.', E'Great couple photography is less about perfect poses and more about capturing authentic emotion. Here are my favorite approaches.\n\n## The Forehead Touch\n\nSimple, intimate, and universally flattering. Have the couple gently touch foreheads while closing their eyes. This creates a sense of quiet intimacy.\n\n## The Walk Together\n\nWalking hand in hand creates natural, relaxed images. It gives couples something to do with their bodies and often produces genuine smiles and laughter.\n\n## The Whisper\n\nHave one partner whisper something to the other. This almost always produces a genuine laugh or smile — and those candid reactions make for incredible photos.\n\n## The Dip\n\nA classic romantic pose. The partner dips the other back slightly while looking into their eyes. It''s dramatic, cinematic, and always a crowd-pleaser.\n\n## Looking Away Together\n\nBoth partners looking in the same direction, perhaps at a sunset or view, creates a storytelling quality that draws viewers into the image.\n\n## The Key Takeaway\n\nThe best poses don''t feel like poses. They feel like moments. Focus on creating genuine interactions and the magic will follow.', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80', 'Tips & Guides', ARRAY['poses', 'couples', 'photography tips'], '5 min read', 'published', '2026-01-10T00:00:00Z'),
('why-invest-professional-photography', 'Why Investing in Professional Photography Is Worth Every Penny', 'Understanding the true value of professional photography and why it should be a priority in your wedding or event budget.', E'In an age where everyone has a camera in their pocket, it''s easy to question the value of hiring a professional photographer. But the truth is, professional photography is an investment in memories that will last a lifetime.\n\n## Expertise Matters\n\nProfessional photographers understand lighting, composition, and timing in ways that can''t be replicated with a smartphone. They anticipate moments before they happen.\n\n## Equipment Makes a Difference\n\nProfessional-grade cameras, lenses, and lighting equipment capture detail, color, and depth that consumer devices simply cannot match.\n\n## Post-Processing Is an Art\n\nThe magic doesn''t stop at the shutter click. Professional editing and color grading transform good photos into extraordinary works of art.\n\n## Peace of Mind\n\nKnowing that a skilled professional is documenting your special day allows you to be fully present and enjoy every moment.\n\n## Photos Are Forever\n\nFlowers will wilt, the cake will be eaten, the music will fade. But your photographs will remain, allowing you to relive the emotions of that day for decades to come.', 'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=800&q=80', 'Photography', ARRAY['investment', 'professional photography', 'value'], '7 min read', 'published', '2025-12-20T00:00:00Z');

-- Print Products
insert into public.print_products (name, slug, description, image, sort_order) values
('Canvas Print', 'canvas-print', 'Museum-quality canvas prints with rich color and stunning detail. Gallery wrapped on 1.5" stretcher bars.', 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=600&q=80', 1),
('Photo Book', 'photo-book', 'Handcrafted photo books with lay-flat pages, premium paper, and luxurious leather or linen covers.', 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=80', 2),
('Framed Print', 'framed-print', 'Premium framed prints with archival-quality paper, UV-protective glass, and handcrafted wooden frames.', 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=600&q=80', 3),
('Premium Album', 'album', 'Heirloom-quality albums designed to be passed down through generations. Italian leather cover with gilt edging.', 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80', 4);

insert into public.product_variants (product_id, size, price, sort_order) values
((select id from public.print_products where slug = 'canvas-print'), '16x20', 150, 1),
((select id from public.print_products where slug = 'canvas-print'), '24x36', 250, 2),
((select id from public.print_products where slug = 'canvas-print'), '30x40', 350, 3),
((select id from public.print_products where slug = 'photo-book'), '10x10 (20 pages)', 200, 1),
((select id from public.print_products where slug = 'photo-book'), '12x12 (30 pages)', 350, 2),
((select id from public.print_products where slug = 'photo-book'), '12x12 (50 pages)', 500, 3),
((select id from public.print_products where slug = 'framed-print'), '11x14', 180, 1),
((select id from public.print_products where slug = 'framed-print'), '16x20', 280, 2),
((select id from public.print_products where slug = 'framed-print'), '24x36', 420, 3),
((select id from public.print_products where slug = 'album'), '10x10 (20 spreads)', 400, 1),
((select id from public.print_products where slug = 'album'), '12x12 (30 spreads)', 600, 2),
((select id from public.print_products where slug = 'album'), '14x14 (40 spreads)', 900, 3);

-- Auto-update updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_site_settings_update before update on public.site_settings
  for each row execute function public.handle_updated_at();

create trigger on_blog_posts_update before update on public.blog_posts
  for each row execute function public.handle_updated_at();
