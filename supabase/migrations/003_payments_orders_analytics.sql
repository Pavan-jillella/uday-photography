-- ═══════════════════════════════════════════════════════════════
-- UDAY Photography SaaS — Phase 3-5: Payments, Orders, Analytics
-- ═══════════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════════
-- PAYMENTS — Track all Stripe payments
-- ═══════════════════════════════════════════════════════════════
create table public.payments (
  id uuid primary key default uuid_generate_v4(),
  stripe_payment_intent_id text unique,
  stripe_checkout_session_id text unique,
  amount integer not null,                    -- in cents
  currency text not null default 'usd',
  status text not null default 'pending' check (status in ('pending', 'processing', 'succeeded', 'failed', 'refunded')),
  payment_type text not null check (payment_type in ('booking_deposit', 'booking_balance', 'print_order', 'gallery_upgrade')),
  -- Polymorphic reference
  booking_id uuid references public.bookings(id) on delete set null,
  order_id uuid,  -- Will reference orders table
  customer_email text not null default '',
  customer_name text not null default '',
  metadata jsonb not null default '{}',       -- Store any extra Stripe metadata
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_payments_booking on public.payments(booking_id);
create index idx_payments_order on public.payments(order_id);
create index idx_payments_stripe_session on public.payments(stripe_checkout_session_id);
create index idx_payments_status on public.payments(status);
create index idx_payments_created on public.payments(created_at desc);

alter table public.payments enable row level security;
create policy "Anyone can create payments" on public.payments for insert with check (true);
create policy "Auth can read all payments" on public.payments for select using (auth.role() = 'authenticated');
create policy "Auth can update payments" on public.payments for update using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- ORDERS — Print store orders
-- ═══════════════════════════════════════════════════════════════
create table public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text not null unique,          -- Human-readable: ORD-XXXXXX
  customer_email text not null,
  customer_name text not null default '',
  customer_phone text not null default '',
  shipping_address jsonb not null default '{}', -- {line1, line2, city, state, postal_code, country}
  subtotal integer not null default 0,        -- in cents
  shipping integer not null default 0,        -- in cents
  tax integer not null default 0,             -- in cents
  total integer not null default 0,           -- in cents
  status text not null default 'pending' check (status in ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  tracking_number text,
  tracking_url text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_orders_email on public.orders(customer_email);
create index idx_orders_status on public.orders(status);
create index idx_orders_created on public.orders(created_at desc);

alter table public.orders enable row level security;
create policy "Anyone can create orders" on public.orders for insert with check (true);
create policy "Auth can read all orders" on public.orders for select using (auth.role() = 'authenticated');
create policy "Auth can update orders" on public.orders for update using (auth.role() = 'authenticated');

-- Add foreign key now that orders table exists
alter table public.payments add constraint payments_order_id_fkey
  foreign key (order_id) references public.orders(id) on delete set null;

-- ═══════════════════════════════════════════════════════════════
-- ORDER ITEMS — Line items in each order
-- ═══════════════════════════════════════════════════════════════
create table public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.print_products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_size text not null,
  quantity integer not null default 1,
  unit_price integer not null,                -- in cents
  total_price integer not null,               -- in cents (unit_price * quantity)
  image_url text,                             -- Custom image for this print (from gallery)
  gallery_photo_id uuid references public.gallery_photos(id) on delete set null,
  created_at timestamptz not null default now()
);

create index idx_order_items_order on public.order_items(order_id);

alter table public.order_items enable row level security;
create policy "Anyone can create order items" on public.order_items for insert with check (true);
create policy "Auth can read all order items" on public.order_items for select using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- ANALYTICS EVENTS — Track site-wide engagement
-- ═══════════════════════════════════════════════════════════════
create table public.analytics_events (
  id uuid primary key default uuid_generate_v4(),
  event_type text not null,                   -- page_view, booking_started, booking_completed, checkout_started, etc.
  page_path text not null default '',
  referrer text not null default '',
  user_agent text not null default '',
  ip_address text,
  session_id text not null default '',        -- Client-generated session ID
  metadata jsonb not null default '{}',       -- Event-specific data
  created_at timestamptz not null default now()
);

create index idx_analytics_type on public.analytics_events(event_type);
create index idx_analytics_created on public.analytics_events(created_at desc);
create index idx_analytics_session on public.analytics_events(session_id);
create index idx_analytics_page on public.analytics_events(page_path);

alter table public.analytics_events enable row level security;
-- Anyone can log analytics (client-side tracking)
create policy "Anyone can log analytics" on public.analytics_events for insert with check (true);
-- Only authenticated can read analytics
create policy "Auth can read analytics" on public.analytics_events for select using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- DAILY STATS — Aggregated daily metrics (for dashboard)
-- ═══════════════════════════════════════════════════════════════
create table public.daily_stats (
  id uuid primary key default uuid_generate_v4(),
  date date not null unique,
  page_views integer not null default 0,
  unique_visitors integer not null default 0,
  bookings_started integer not null default 0,
  bookings_completed integer not null default 0,
  orders_placed integer not null default 0,
  revenue integer not null default 0,         -- in cents
  gallery_views integer not null default 0,
  gallery_downloads integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_daily_stats_date on public.daily_stats(date desc);

alter table public.daily_stats enable row level security;
create policy "Auth can read daily stats" on public.daily_stats for select using (auth.role() = 'authenticated');
create policy "Auth can manage daily stats" on public.daily_stats for all using (auth.role() = 'authenticated');

-- ═══════════════════════════════════════════════════════════════
-- ADD STRIPE FIELDS TO BOOKINGS
-- ═══════════════════════════════════════════════════════════════
alter table public.bookings add column if not exists deposit_amount integer;
alter table public.bookings add column if not exists deposit_paid_at timestamptz;
alter table public.bookings add column if not exists balance_amount integer;
alter table public.bookings add column if not exists balance_paid_at timestamptz;
alter table public.bookings add column if not exists stripe_customer_id text;

-- ═══════════════════════════════════════════════════════════════
-- TRIGGERS — Keep updated_at in sync
-- ═══════════════════════════════════════════════════════════════
create trigger on_payments_update before update on public.payments
  for each row execute function public.handle_updated_at();

create trigger on_orders_update before update on public.orders
  for each row execute function public.handle_updated_at();

create trigger on_daily_stats_update before update on public.daily_stats
  for each row execute function public.handle_updated_at();

-- ═══════════════════════════════════════════════════════════════
-- FUNCTION: Generate order number
-- ═══════════════════════════════════════════════════════════════
create or replace function public.generate_order_number()
returns trigger as $$
begin
  NEW.order_number = 'ORD-' || upper(substr(md5(random()::text), 1, 6));
  return NEW;
end;
$$ language plpgsql;

create trigger on_order_insert_generate_number
  before insert on public.orders
  for each row
  when (NEW.order_number is null or NEW.order_number = '')
  execute function public.generate_order_number();

-- ═══════════════════════════════════════════════════════════════
-- FUNCTION: Aggregate daily stats from analytics
-- ═══════════════════════════════════════════════════════════════
create or replace function public.aggregate_daily_stats(target_date date default current_date)
returns void as $$
begin
  insert into public.daily_stats (date, page_views, unique_visitors, gallery_views, gallery_downloads)
  select
    target_date,
    count(*) filter (where event_type = 'page_view'),
    count(distinct session_id),
    count(*) filter (where event_type = 'gallery_view'),
    count(*) filter (where event_type = 'gallery_download')
  from public.analytics_events
  where created_at::date = target_date
  on conflict (date) do update set
    page_views = EXCLUDED.page_views,
    unique_visitors = EXCLUDED.unique_visitors,
    gallery_views = EXCLUDED.gallery_views,
    gallery_downloads = EXCLUDED.gallery_downloads,
    updated_at = now();
end;
$$ language plpgsql;
