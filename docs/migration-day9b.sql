-- AL QADIR - Day9b security migration. ADDITIVE ONLY: one function, one trigger, one narrowed grant.
-- No table, column or row is deleted, no data changes. Applied by `node scripts/db-migrate.mjs day9b`,
-- or by hand: Supabase > SQL Editor > New query > paste all > Run. Safe to run again (idempotent).
--
-- Why: checkout links a guest order to the account that owns the email. Signed-in users could change their
-- own profiles.email through the REST API, so an attacker could point their account at someone else's email
-- and receive that person's guest orders. Fixed three ways:
-- 1. find_user_by_email(): the truth is auth.users (verified by Supabase Auth), read by the service role only.
-- 2. profiles.email is kept equal to the signed-in user's real auth email on every insert/update made by a
--    customer. The account page keeps working (it writes the same email); only a forged change is ignored.
-- 3. Reviews are written only by POST /api/reviews (service role, which checks the order + product), so the
--    direct REST insert grant for signed-in users is withdrawn.

begin;

create or replace function public.find_user_by_email(p_email text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from auth.users where lower(email) = lower(trim(p_email)) order by created_at limit 1;
$$;
revoke all on function public.find_user_by_email(text) from public, anon, authenticated;
grant execute on function public.find_user_by_email(text) to service_role;

create or replace function public.lock_profile_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' and auth.uid() is not null then
    new.email := (select lower(email) from auth.users where id = auth.uid());
  end if;
  return new;
end;
$$;
drop trigger if exists lock_profile_email on public.profiles;
create trigger lock_profile_email before insert or update on public.profiles
  for each row execute function public.lock_profile_email();

revoke insert on public.reviews from authenticated;

commit;

-- ---------- Check (run after) ----------
-- select has_function_privilege('anon', 'public.find_user_by_email(text)', 'execute');   -- false
-- select has_table_privilege('authenticated', 'public.reviews', 'insert');                -- false
-- select tgname from pg_trigger where tgname = 'lock_profile_email';                       -- 1 row
