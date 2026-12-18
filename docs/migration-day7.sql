-- AL QADIR - Day7 hardening migration. ADDITIVE ONLY: no table, column or row is deleted, no data changes.
-- Run once in Supabase > SQL Editor > New query > paste all > Run. Safe to run again (idempotent).
-- The site works before AND after this runs (lib/products.ts falls back), so there is no deploy order.
--
-- What it closes (anyone holding the public anon key could read these through the REST API):
--   1. reviews.user_id / reviews.order_id      -> hidden; a computed is_verified flag is readable instead
--   2. product_variants.sku / stock_qty        -> hidden (table is empty today; checkout reads it server-side)
--   3. active products inside a HIDDEN category -> no longer readable (pages already hid them)
--   4. internal settings (pickup_id, pickup_pincode, channel) -> no longer public; server uses service role

begin;

-- NOTE for future code: after this runs, anon/authenticated reads of reviews and product_variants must name
-- their columns (no select("*"), no insert(...).select() on reviews). Server code with the service role is unaffected.

-- 1. Reviews: computed "verified buyer" flag, then column-level read access without user_id / order_id.
alter table public.reviews
  add column if not exists is_verified boolean generated always as (order_id is not null) stored;

revoke select on public.reviews from anon, authenticated;
grant select (id, product_id, rating, title, comment, image_url, is_approved, is_verified, created_at, updated_at)
  on public.reviews to anon, authenticated;
-- RLS "Public read approved reviews" still limits rows to is_approved. The insert grant is unchanged.

-- 2. Variants: no sku or exact stock for the public.
revoke select on public.product_variants from anon, authenticated;
grant select (id, product_id, name, price, mrp, is_default, is_active, created_at, updated_at)
  on public.product_variants to anon, authenticated;

-- 3. Products: readable only when the product AND its category are active.
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products
  for select to anon, authenticated
  using (
    is_active
    and exists (select 1 from public.categories c where c.id = category_id and c.is_active)
  );

-- 4. Settings: only the keys the storefront shows. Everything else stays service-role only.
drop policy if exists "Public read settings" on public.settings;
create policy "Public read settings" on public.settings
  for select to anon, authenticated
  using (key in ('support_phone', 'whatsapp_number', 'whatsapp_prefill',
                 'free_shipping_threshold', 'shipping_fee', 'cod_fee'));

commit;

-- ---------- Check (run after; each line should match the comment) ----------
-- select column_name from information_schema.column_privileges
--   where table_name = 'reviews' and grantee = 'anon' and privilege_type = 'SELECT' order by 1;
--   -> no user_id, no order_id, includes is_verified
-- select key from public.settings;  -- as service role: all 9 keys still there (nothing deleted)
-- select count(*) from public.reviews;  -- unchanged
