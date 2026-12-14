-- =====================================================================
-- AL QADIR (alqadir.in) - Supabase schema
-- Version 1 - 2026-12-14 (Day 2)
--
-- Run the whole file in Supabase > SQL editor. Safe to re-run:
--   tables use IF NOT EXISTS, triggers/policies are dropped and recreated,
--   seeds use ON CONFLICT DO NOTHING (a re-run never overwrites admin edits).
-- Changing the schema later: append a "Version 2" block at the end with
-- ALTER statements and bump the header. Never edit v1 tables in place.
--
-- Money is whole INR (int). Prices are trusted only from this DB.
-- Writes to orders, order_items, coupons, admins happen only in
-- app/api/**/route.ts with the service_role key (it bypasses RLS).
--
-- Changelog
--   v1  15 tables, RLS, storage buckets, seeds, customer phone fill.
-- =====================================================================


-- ---------- 1. updated_at helper ----------
create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ---------- 2. Tables ----------
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Size, badge and shipping box live on the category (CLAUDE.md DATA rule).
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  size_label text not null default '',            -- 12ml / 50g
  badge text,                                     -- ALCOHOL-FREE
  weight_kg numeric(6,3) not null default 0.2,
  box text,                                       -- LxBxH cm, e.g. 12x10x8
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- size_label, badge, weight and box are seeded from the category.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid not null references public.categories (id) on delete restrict,
  short_description text,
  description text,
  price int not null check (price > 0),           -- sale price INR
  mrp int not null check (mrp >= price),
  size_label text not null,
  scent_notes text[] not null default '{}',
  family text,
  badge text,
  images text[] not null default '{}',
  stock_qty int not null default 100 check (stock_qty >= 0),
  weight_kg numeric(6,3) not null default 0.2,
  length_cm numeric(6,1) not null default 12,
  breadth_cm numeric(6,1) not null default 10,
  height_cm numeric(6,1) not null default 8,
  is_free_shipping boolean not null default false,
  shipping_fee_override int check (shipping_fee_override >= 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  is_bestseller boolean not null default false,
  is_new_arrival boolean not null default false,
  rating_avg numeric(2,1) not null default 0 check (rating_avg between 0 and 5),
  rating_count int not null default 0 check (rating_count >= 0),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_active_sort_idx on public.products (is_active, sort_order);

-- Empty for now: every product is its own single variant and products.price is the source of truth.
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null,
  sku text not null unique,
  price int not null check (price > 0),
  mrp int not null check (mrp >= price),
  stock_qty int not null default 100 check (stock_qty >= 0),
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists product_variants_one_default_idx
  on public.product_variants (product_id) where is_default;

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists product_images_product_idx on public.product_images (product_id);

create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  type text not null,
  title text,
  subtitle text,
  image_url text,
  link_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pages (
  slug text primary key,
  title text not null,
  content text,
  content_json jsonb not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  discount_type text not null check (discount_type in ('percent', 'flat')),
  discount_value int not null check (discount_value > 0),
  min_order int not null default 0 check (min_order >= 0),
  max_discount int check (max_discount > 0),
  is_active boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (discount_type <> 'percent' or discount_value <= 100),
  check (starts_at is null or ends_at is null or ends_at > starts_at)
);

-- One row per auth user. phone is filled from checkout when empty (trigger in section 3).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  phone varchar(10) check (phone ~ '^[6-9][0-9]{9}$'),
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_phone_idx on public.profiles (phone);
create index if not exists profiles_email_idx on public.profiles (email);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  phone varchar(10) not null check (phone ~ '^[6-9][0-9]{9}$'),
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  pincode varchar(6) not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses (user_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles (id) on delete set null,
  name text not null,
  phone varchar(10) not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  pincode varchar(6) not null check (pincode ~ '^[1-9][0-9]{5}$'),
  subtotal int not null check (subtotal >= 0),
  shipping_fee int not null default 0 check (shipping_fee >= 0),
  cod_fee int not null default 0 check (cod_fee >= 0),
  discount int not null default 0 check (discount >= 0),
  total int not null check (total >= 0),
  payment_method text not null check (payment_method in ('prepaid', 'cod')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  order_status text not null default 'placed'
    check (order_status in ('placed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled')),
  awb text,
  courier_name text,
  tracking_url text,
  shiprocket_order_id text,
  shipment_id text,
  invoice_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total = subtotal + shipping_fee + cod_fee - discount)
);
create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_phone_idx on public.orders (phone);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  qty int not null check (qty > 0),
  price_at_purchase int not null check (price_at_purchase >= 0),
  name_snapshot text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  order_id uuid references public.orders (id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  title text check (char_length(title) <= 120),
  comment text check (char_length(comment) <= 2000),
  image_url text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reviews_product_idx on public.reviews (product_id) where is_approved;

create table if not exists public.wishlist (
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- Public read (RLS below). Never store secrets here.
create table if not exists public.settings (
  key text primary key,
  value text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- ---------- 3. Triggers ----------
-- updated_at on every table + RLS on every table.
do $$
declare t text;
begin
  foreach t in array array[
    'admins', 'categories', 'products', 'product_variants', 'product_images',
    'homepage_sections', 'pages', 'coupons', 'profiles', 'addresses',
    'orders', 'order_items', 'reviews', 'wishlist', 'settings'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function public.update_updated_at_column()', t);
  end loop;
end $$;

-- New auth user (signup or checkout auto-account) -> profiles row.
-- Phone comes from user metadata only when it is a valid 10 digit mobile.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  meta_phone text;
begin
  meta_phone := new.raw_user_meta_data ->> 'phone';
  insert into public.profiles (id, email, name, phone)
  values (
    new.id,
    lower(new.email),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    case when meta_phone ~ '^[6-9][0-9]{9}$' then meta_phone end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Checkout: copy the order phone to the customer profile only when the profile has none.
create or replace function public.fill_profile_phone_from_order()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.user_id is not null then
    update public.profiles set phone = new.phone
    where id = new.user_id and phone is null;
  end if;
  return new;
end;
$$;
drop trigger if exists fill_profile_phone on public.orders;
create trigger fill_profile_phone after insert on public.orders
  for each row execute function public.fill_profile_phone_from_order();


-- ---------- 4. Grants (least privilege; RLS still filters rows) ----------
revoke all on all tables in schema public from anon, authenticated;
grant select on public.categories, public.products, public.product_variants, public.product_images,
  public.homepage_sections, public.pages, public.settings, public.reviews to anon, authenticated;
grant select on public.admins, public.orders, public.order_items to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select, insert, delete on public.wishlist to authenticated;
grant insert on public.reviews to authenticated;
grant all on all tables in schema public to service_role;


-- ---------- 5. RLS policies (no policy = deny) ----------
-- Public catalog
drop policy if exists "Public read active categories" on public.categories;
create policy "Public read active categories" on public.categories
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read active variants" on public.product_variants;
create policy "Public read active variants" on public.product_variants
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read active images" on public.product_images;
create policy "Public read active images" on public.product_images
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read active sections" on public.homepage_sections;
create policy "Public read active sections" on public.homepage_sections
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read active pages" on public.pages;
create policy "Public read active pages" on public.pages
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read settings" on public.settings;
create policy "Public read settings" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "Public read approved reviews" on public.reviews;
create policy "Public read approved reviews" on public.reviews
  for select to anon, authenticated using (is_approved);

-- Signed-in customers: own rows only
drop policy if exists "Users insert own reviews" on public.reviews;
create policy "Users insert own reviews" on public.reviews
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and is_approved = false
    and (order_id is null or exists (
      select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())))
  );

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "Users manage own addresses" on public.addresses;
create policy "Users manage own addresses" on public.addresses
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own wishlist" on public.wishlist;
create policy "Users manage own wishlist" on public.wishlist
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "Users read own orders" on public.orders;
create policy "Users read own orders" on public.orders
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users read own order items" on public.order_items;
create policy "Users read own order items" on public.order_items
  for select to authenticated using (exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- Admin check from app/admin/layout without the service key: a user can see only their own admins row.
drop policy if exists "Admins read self" on public.admins;
create policy "Admins read self" on public.admins
  for select to authenticated using (email = lower((select auth.jwt() ->> 'email')));

-- coupons: no policy (validated in API routes with service_role).


-- ---------- 6. Storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('products',   'products',   true,  2097152, array['image/webp', 'image/jpeg', 'image/png', 'image/avif']),
  ('categories', 'categories', true,  2097152, array['image/webp', 'image/jpeg', 'image/png', 'image/avif']),
  ('banners',    'banners',    true,  2097152, array['image/webp', 'image/jpeg', 'image/png', 'image/avif']),
  ('reviews',    'reviews',    true,  2097152, array['image/webp', 'image/jpeg', 'image/png', 'image/avif']),
  ('frames',     'frames',     true,  2097152, array['image/webp', 'image/jpeg', 'image/png', 'image/avif']),
  ('invoices',   'invoices',   false, 5242880, array['application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read for media buckets. No insert/update/delete policy: uploads go through
-- API routes with service_role. invoices has no policy: serve it with signed URLs.
drop policy if exists "Public read media" on storage.objects;
create policy "Public read media" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('products', 'categories', 'banners', 'reviews', 'frames'));


-- ---------- 7. Seeds ----------
insert into public.admins (email) values
  ('khan.touseef@gmail.com'),
  ('shakeeb1299@gmail.com'),
  ('alqadir.inn@gmail.com')
on conflict (email) do nothing;

insert into public.categories (name, slug, description, size_label, badge, weight_kg, box, sort_order, is_active) values
  ('Attar',     'attar',     'Pure alcohol-free attar, 12ml.', '12ml', 'ALCOHOL-FREE', 0.2, '12x10x8',  1, true),
  ('Bakhoor',   'bakhoor',   'Bakhoor for the home, 50g.',     '50g',  'ALCOHOL-FREE', 0.5, '15x12x8',  2, true),
  ('Perfumes',  'perfumes',  null, '', null, 0.2, '12x10x8',  3, false),
  ('Oud',       'oud',       null, '', null, 0.2, '12x10x8',  4, false),
  ('Gift Sets', 'gift-sets', null, '', null, 0.5, '18x15x10', 5, false),
  ('Mukhallat', 'mukhallat', null, '', null, 0.2, '12x10x8',  6, false)
on conflict (slug) do nothing;

-- 7 active + 3 inactive placeholders = 10. Attar 0.2kg 12x10x8, bakhoor 0.5kg 15x12x8.
insert into public.products (
  name, slug, category_id, short_description, price, mrp, size_label, badge, weight_kg,
  length_cm, breadth_cm, height_cm, scent_notes, family,
  is_active, is_featured, is_bestseller, is_new_arrival, sort_order
)
select v.name, v.slug, c.id, v.short_description, v.price, v.mrp, c.size_label, c.badge, c.weight_kg,
  v.l, v.b, v.h, v.notes, v.family,
  v.active, v.featured, v.bestseller, v.new_arrival, v.sort_order
from (values
  ('Bakhoor Al Malaki', 'bakhoor-al-malaki', 'bakhoor', 'Royal bakhoor of oud and soft smoke.',  499, 700,  15, 12, 8,
    array['Bakhoor', 'Oud', 'Smoky'],                 'Oud',      true,  false, true,  false, 1),
  ('Luxe',              'luxe',              'attar',   'Oriental warmth of spice and amber.',   600, 999,  12, 10, 8,
    array['Oriental', 'Spicy', 'Amber'],              'Oriental', true,  false, true,  false, 2),
  ('Silky Night',       'silky-night',       'attar',   'White florals folded into musk.',       600, 999,  12, 10, 8,
    array['White Floral', 'Musk'],                    'Floral',   true,  false, true,  false, 3),
  ('Espresso',          'espresso',          'attar',   'Roasted coffee, warm and sweet.',       600, 999,  12, 10, 8,
    array['Coffee', 'Warm', 'Sweet'],                 'Gourmand', true,  false, false, true,  4),
  ('Rooh Al Arab',      'rooh-al-arab',      'attar',   'Cambodian and Hindi oud over amber.',   700, 1000, 12, 10, 8,
    array['Cambodian Oud', 'Hindi Oud', 'Amber'],     'Oud',      true,  true,  true,  false, 5),
  ('Al Oud Al Abyad',   'al-oud-al-abyad',   'attar',   'White oud and clean musk.',             800, 1100, 12, 10, 8,
    array['White Oud', 'Musk', 'Clean'],              'Oud',      true,  false, false, true,  6),
  ('Layali Flora',      'layali-flora',      'attar',   'Rose, sweet and floral.',               600, 999,  12, 10, 8,
    array['Floral', 'Rose', 'Sweet'],                 'Floral',   true,  false, false, true,  7),
  ('Coming Soon 1',     'coming-soon-1',     'attar',   null,                                    600, 999,  12, 10, 8,
    array[]::text[],                                  null,       false, false, false, false, 8),
  ('Coming Soon 2',     'coming-soon-2',     'attar',   null,                                    600, 999,  12, 10, 8,
    array[]::text[],                                  null,       false, false, false, false, 9),
  ('Coming Soon 3',     'coming-soon-3',     'attar',   null,                                    600, 999,  12, 10, 8,
    array[]::text[],                                  null,       false, false, false, false, 10)
) as v(name, slug, category_slug, short_description, price, mrp, l, b, h,
       notes, family, active, featured, bestseller, new_arrival, sort_order)
join public.categories c on c.slug = v.category_slug
on conflict (slug) do nothing;

insert into public.homepage_sections (key, type, title, subtitle, link_url, sort_order, payload) values
  ('hero',             'hero',          'Wear Royalty',     'Pure 12ml attar. Alcohol-free.', '/shop', 1,
    '{"featured_slug": "rooh-al-arab", "cta_label": "Shop Attar"}'),
  ('bestsellers',      'product_rail',  'Bestsellers',      null, '/shop', 2, '{"filter": "is_bestseller", "limit": 4}'),
  ('new_arrivals',     'product_rail',  'New Arrivals',     null, '/shop', 3, '{"filter": "is_new_arrival", "limit": 4}'),
  ('collections',      'collections',   'Collections',      'Attar to wear, bakhoor to burn.', '/shop', 4,
    '{"category_slugs": ["attar", "bakhoor"]}'),
  ('category_display', 'category_grid', 'Shop by Category', null, '/shop', 5, '{"source": "categories"}'),
  ('banners',          'banners',       null,               null, null,    6, '{"items": []}')
on conflict (key) do nothing;

insert into public.pages (slug, title, content, content_json) values (
  'about-us',
  'About Us',
  'AL QADIR makes pure, alcohol-free attar and bakhoor.',
  '{"sections": [
    {"key": "story",      "heading": "Our Story",           "body": "AL QADIR began with a love for traditional attar and bakhoor, and a wish to share it without shortcuts."},
    {"key": "journey",    "heading": "Our Journey",         "body": "We started small and grow one customer at a time, keeping every order personal."},
    {"key": "passion",    "heading": "Our Passion",         "body": "Fragrance is memory. We choose scents that feel personal and stay close to the skin."},
    {"key": "quality",    "heading": "Our Quality",         "body": "Every attar is alcohol-free, and every order ships within 24-48 hours, packed to arrive safely."},
    {"key": "values",     "heading": "Our Values",          "body": "Honest prices, clear notes and real support on call and WhatsApp."},
    {"key": "why_choose", "heading": "Why Choose AL QADIR", "body": "Alcohol-free attar under 1000, prepaid or cash on delivery, and a reply within 48 hours."}
  ]}'::jsonb
)
on conflict (slug) do nothing;

insert into public.coupons (code, discount_type, discount_value, min_order, is_active)
values ('WELCOME10', 'percent', 10, 0, false)
on conflict (code) do nothing;

insert into public.settings (key, value) values
  ('support_phone',           '919175931299'),
  ('whatsapp_number',         '919175931299'),
  ('whatsapp_prefill',        'Hi, this is regarding an AL QADIR order.'),
  ('free_shipping_threshold', '999'),
  ('shipping_fee',            '79'),
  ('cod_fee',                 '49'),
  ('pickup_pincode',          '431001'),
  ('pickup_id',               'ALQADIR_HOME'),
  ('channel',                 'ALQADIR Website')
on conflict (key) do nothing;


-- ---------- 8. Check (run after the file) ----------
-- select
--   (select count(*) from public.categories) as categories,                          -- 6
--   (select count(*) from public.categories where is_active) as active_categories,   -- 2
--   (select count(*) from public.products) as products,                              -- 10
--   (select count(*) from public.products where is_active) as active_products;       -- 7
