-- AL QADIR - Day12 migration. ADDITIVE ONLY: two new tables + one function, no deletes, no data change.
-- Applied by `node scripts/db-migrate.mjs day12` (Supabase Management API), or by hand:
-- Supabase > SQL Editor > New query > paste all > Run. Safe to run again (idempotent).
--
-- 1. rate_limits: shared counters for the public API limits (checkout, coupons, track, reviews), so a limit
--    holds across every Vercel instance instead of per instance. rate_hit() counts one hit atomically.
-- 2. webhook_events: every Razorpay webhook event id we processed, so a replayed event changes nothing.
-- Both tables: RLS on, no policies, no grants for anon/authenticated -> service role (API routes) only.
-- service_role is granted explicitly: tables made through the Management API do not get the default grants.

begin;

create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  count int not null default 0
);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;
grant select, insert, update, delete on public.rate_limits to service_role;

create table if not exists public.webhook_events (
  event_id text primary key,
  order_no text,
  event text,
  created_at timestamptz not null default now()
);
alter table public.webhook_events enable row level security;
revoke all on public.webhook_events from anon, authenticated;
grant select, insert, update, delete on public.webhook_events to service_role;

-- true = allowed. One atomic upsert per hit: a new window starts once the old one has passed.
create or replace function public.rate_hit(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
begin
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, now(), 1)
  on conflict (key) do update
     set count = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.count + 1 end,
         window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning count into v_count;
  return v_count <= p_limit;
end;
$$;
revoke all on function public.rate_hit(text, int, int) from public, anon, authenticated;
grant execute on function public.rate_hit(text, int, int) to service_role;

commit;

-- ---------- Check (run after) ----------
-- select has_table_privilege('anon', 'public.rate_limits', 'select');     -- false
-- select has_table_privilege('anon', 'public.webhook_events', 'select');  -- false
