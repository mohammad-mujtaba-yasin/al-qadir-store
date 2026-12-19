-- AL QADIR - Day11 launch-harden migration. ADDITIVE ONLY: one nullable column, no deletes, no data change.
-- Applied by `node scripts/db-migrate.mjs day11` (Supabase Management API), or by hand:
-- Supabase > SQL Editor > New query > paste all > Run. Safe to run again (idempotent).
--
-- orders.shipping_lock_at: set while a courier booking runs (POST /api/shipping/confirm). A second Confirm for
-- the same order within 2 minutes is refused, so two admins (or two tabs) can never book and pay twice.
-- Cleared when the booking finishes or fails.
-- Also replaces confirm_order() so the last unit can never be sold twice (see below).

begin;

alter table public.orders add column if not exists shipping_lock_at timestamptz;

-- confirm_order v2 (replaces the Day9 body, same name, same grants): refuses to oversell. If any item has less
-- stock than ordered, nothing changes and it raises 'not enough stock' (the API answers "sold out"). A coupon
-- that reached its usage_limit is not counted past the limit. Still idempotent, still service role only.
create or replace function public.confirm_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
begin
  if exists (
    select 1
      from (select product_id, sum(qty)::int as qty from public.order_items
             where order_id = p_order_id and product_id is not null group by product_id) i
      join public.products p on p.id = i.product_id
     where p.stock_qty < i.qty
  ) and exists (select 1 from public.orders where id = p_order_id and confirmed_at is null) then
    raise exception 'not enough stock' using errcode = 'P0001';
  end if;

  update public.orders set confirmed_at = now()
   where id = p_order_id and confirmed_at is null
  returning coupon_code into v_code;
  if not found then
    return false;
  end if;

  update public.products p set stock_qty = p.stock_qty - i.qty
    from (select product_id, sum(qty)::int as qty from public.order_items
           where order_id = p_order_id and product_id is not null group by product_id) i
   where p.id = i.product_id;

  if v_code is not null then
    update public.coupons set used_count = used_count + 1
     where code = v_code and (usage_limit is null or used_count < usage_limit);
  end if;
  return true;
end;
$$;
revoke all on function public.confirm_order(uuid) from public, anon, authenticated;
grant execute on function public.confirm_order(uuid) to service_role;

commit;

-- ---------- Check (run after) ----------
-- select column_name from information_schema.columns where table_name = 'orders' and column_name = 'shipping_lock_at';
