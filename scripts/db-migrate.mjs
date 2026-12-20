// Applies a docs/migration-*.sql file through the Supabase Management API, only when its check says it is
// missing. Reads SUPABASE_PROJECT_REF + SUPABASE_ACCESS_TOKEN from .env.local; never prints them.
// Usage: node scripts/db-migrate.mjs day7|day8|day9|day9b|day10|day11|day12|day13|day14   (both migrations are additive and safe to re-run)
import fs from "node:fs";
const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").replace(/^﻿/, "").split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const ref = process.env.SUPABASE_PROJECT_REF || env.SUPABASE_PROJECT_REF;
const token = process.env.SUPABASE_ACCESS_TOKEN || env.SUPABASE_ACCESS_TOKEN;

const CHECKS = {
  day7: `select
    exists(select 1 from information_schema.columns where table_schema='public' and table_name='reviews' and column_name='is_verified') as reviews_verified,
    coalesce((select qual like '%support_phone%' from pg_policies where tablename='settings' and policyname='Public read settings'), false) as settings_allowlist,
    coalesce((select qual like '%categories%' from pg_policies where tablename='products' and policyname='Public read active products'), false) as products_category_check`,
  day8: `select
    exists(select 1 from information_schema.columns where table_schema='public' and table_name='coupons' and column_name='usage_limit') as coupon_usage_limit,
    exists(select 1 from information_schema.columns where table_schema='public' and table_name='orders' and column_name='coupon_code') as order_coupon_code,
    exists(select 1 from pg_policies where tablename='wishlist' and policyname='Users manage own wishlist') as wishlist_policy`,
  day9: `select
    exists(select 1 from information_schema.columns where table_schema='public' and table_name='orders' and column_name='confirmed_at') as order_confirmed_at,
    exists(select 1 from pg_proc where proname='confirm_order') as confirm_order_fn,
    not coalesce((select has_function_privilege('anon', 'public.confirm_order(uuid)', 'execute')
      where exists(select 1 from pg_proc where proname='confirm_order')), true) as anon_cannot_confirm`,
  day9b: `select
    exists(select 1 from pg_proc where proname='find_user_by_email') as find_user_fn,
    exists(select 1 from pg_trigger where tgname='lock_profile_email') as profile_email_locked,
    not has_table_privilege('authenticated', 'public.reviews', 'insert') as no_direct_review_insert`,
  day10: `select
    exists(select 1 from information_schema.columns where table_schema='public' and table_name='orders' and column_name='courier_company_id') as order_courier_id,
    exists(select 1 from information_schema.columns where table_schema='public' and table_name='orders' and column_name='delivered_at') as order_delivered_at`,
  day11: `select
    exists(select 1 from information_schema.columns where table_schema='public' and table_name='orders' and column_name='shipping_lock_at') as order_shipping_lock,
    coalesce((select prosrc like '%not enough stock%' from pg_proc where proname='confirm_order'), false) as confirm_refuses_oversell`,
  day12: `select
    exists(select 1 from information_schema.tables where table_schema='public' and table_name='rate_limits') as rate_limits_table,
    exists(select 1 from information_schema.tables where table_schema='public' and table_name='webhook_events') as webhook_events_table,
    exists(select 1 from pg_proc where proname='rate_hit') as rate_hit_fn,
    not coalesce((select has_table_privilege('anon', 'public.webhook_events', 'select')
      where exists(select 1 from information_schema.tables where table_name='webhook_events')), true) as anon_denied,
    coalesce((select has_table_privilege('service_role', 'public.webhook_events', 'insert')
      and has_table_privilege('service_role', 'public.rate_limits', 'select')
      where exists(select 1 from information_schema.tables where table_name='webhook_events')), false) as service_role_granted`,
  day13: `select
    coalesce((select value = '918806641993' from public.settings where key='whatsapp_number'), false) as whatsapp_new_number,
    coalesce((select value = 'Hi, I have a query.' from public.settings where key='whatsapp_prefill'), false) as whatsapp_prefill`,
  day14: `select
    coalesce((select value = '918806641993' from public.settings where key='support_phone'), false) as call_number_8806641993`,
};

async function query(sql) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: sql }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Management API ${res.status}: ${text.slice(0, 160)}`); // DB error text only, never the token
  return JSON.parse(text);
}

(async () => {
  const name = process.argv[2];
  if (!CHECKS[name]) return console.log("usage: node scripts/db-migrate.mjs day7|day8|day9|day9b|day10|day11|day12|day13|day14");
  if (!ref || !token) {
    console.log("No SUPABASE_PROJECT_REF / SUPABASE_ACCESS_TOKEN. Run it by hand: Supabase > SQL Editor > New query >");
    return console.log(`paste docs/migration-${name}.sql > Run.`);
  }
  const before = (await query(CHECKS[name]))[0];
  console.log(`${name} before:`, before);
  if (Object.values(before).every(Boolean)) return console.log(`${name}: already applied, nothing to do.`);
  await query(fs.readFileSync(`docs/migration-${name}.sql`, "utf8"));
  const after = (await query(CHECKS[name]))[0];
  console.log(`${name} after: `, after);
  console.log(Object.values(after).every(Boolean) ? `${name}: APPLIED` : `${name}: check still failing`);
})().catch((error) => {
  console.error("FAILED:", error.message);
  process.exitCode = 1;
});
