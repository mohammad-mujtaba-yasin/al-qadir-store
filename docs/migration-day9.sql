-- AL QADIR - Day9 checkout migration. ADDITIVE ONLY: one new nullable column, one new function, no deletes,
-- no data change. Applied by `node scripts/db-migrate.mjs day9` (Supabase Management API), or by hand:
-- Supabase > SQL Editor > New query > paste all > Run. Safe to run again (idempotent).
--
-- 1. orders.confirmed_at: null = a checkout that was started but not finished (prepaid not paid yet, or COD
--    not confirmed). Set once, by confirm_order(). Track / account show confirmed orders only.
-- 2. confirm_order(order_id): the one place an order becomes real, in a single transaction:
--    marks it confirmed, takes the items out of stock (never below 0) and counts the coupon use.
--    Idempotent: a second call for the same order does nothing and returns false.
--    Only the service role (app/api/** routes) may run it; anon and signed-in users cannot.

begin;

alter table public.orders add column if not exists confirmed_at timestamptz;
create index if not exists orders_confirmed_idx on public.orders (confirmed_at) where confirmed_at is not null;

create or replace function public.confirm_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
begin
  update public.orders
     set confirmed_at = now()
   where id = p_order_id and confirmed_at is null
  returning coupon_code into v_code;
  if not found then
    return false;
  end if;

  update public.products p
     set stock_qty = greatest(p.stock_qty - i.qty, 0)
    from (select product_id, sum(qty)::int as qty
            from public.order_items
           where order_id = p_order_id and product_id is not null
           group by product_id) i
   where p.id = i.product_id;

  if v_code is not null then
    update public.coupons set used_count = used_count + 1 where code = v_code;
  end if;
  return true;
end;
$$;

revoke all on function public.confirm_order(uuid) from public, anon, authenticated;
grant execute on function public.confirm_order(uuid) to service_role;

commit;

-- ---------- Check (run after) ----------
-- select column_name from information_schema.columns where table_name = 'orders' and column_name = 'confirmed_at';
-- select has_function_privilege('anon', 'public.confirm_order(uuid)', 'execute');  -- false
