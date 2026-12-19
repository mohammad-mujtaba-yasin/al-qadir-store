-- AL QADIR - Day10 shipping migration. ADDITIVE ONLY: new nullable columns, no deletes, no data change.
-- Applied by `node scripts/db-migrate.mjs day10` (Supabase Management API), or by hand:
-- Supabase > SQL Editor > New query > paste all > Run. Safe to run again (idempotent).
--
-- orders gets the courier the admin booked (Shiprocket courier_company_id + what it costs us) and the moments
-- the parcel moved, for the order timeline. orders stays service-role write only, exactly as before.

begin;

alter table public.orders add column if not exists courier_company_id int;
alter table public.orders add column if not exists shipping_charge numeric(10, 2);
alter table public.orders add column if not exists shipped_at timestamptz;
alter table public.orders add column if not exists delivered_at timestamptz;
create index if not exists orders_status_idx on public.orders (order_status) where confirmed_at is not null;

commit;

-- ---------- Check (run after) ----------
-- select column_name from information_schema.columns where table_name = 'orders'
--   and column_name in ('courier_company_id', 'shipping_charge', 'shipped_at', 'delivered_at');   -- 4 rows
