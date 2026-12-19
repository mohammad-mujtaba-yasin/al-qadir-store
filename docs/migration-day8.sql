-- AL QADIR - Day8 coupons migration. ADDITIVE ONLY: new nullable/defaulted columns, no deletes, no data change.
-- Applied automatically by `node scripts/db-migrate.mjs day8` (Supabase Management API), or run it by hand:
-- Supabase > SQL Editor > New query > paste all > Run. Safe to run again (idempotent).
--
-- 1. coupons.usage_limit + used_count: "first 100 orders" style codes. Null limit = unlimited.
--    used_count is raised by checkout (Day9) when an order with the code is placed.
-- 2. orders.coupon_code: which code an order used (plain text, so deleting a coupon never touches orders).
-- coupons stays service-role only (no anon/authenticated grant, no policy) exactly as in docs/schema.sql.

begin;

alter table public.coupons add column if not exists usage_limit int;
alter table public.coupons add column if not exists used_count int not null default 0;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'coupons_usage_limit_positive') then
    alter table public.coupons add constraint coupons_usage_limit_positive check (usage_limit is null or usage_limit > 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'coupons_used_count_nonnegative') then
    alter table public.coupons add constraint coupons_used_count_nonnegative check (used_count >= 0);
  end if;
end $$;

alter table public.orders add column if not exists coupon_code text;

commit;

-- ---------- Check (run after) ----------
-- select column_name from information_schema.columns
--   where table_schema = 'public' and table_name = 'coupons' and column_name in ('usage_limit', 'used_count');  -- 2 rows
-- select count(*) from public.coupons;  -- unchanged (WELCOME10 still there, still inactive)
