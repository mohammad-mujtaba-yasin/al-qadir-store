-- Day14: one support number for Call and WhatsApp (+91 88066 41993). Settings value only: no schema change.
-- Additive and safe to re-run (upsert by key). Apply with: node scripts/db-migrate.mjs day14
-- whatsapp_number was already set to the same number by day13; delivery/fee settings are NOT changed.

insert into public.settings (key, value) values
  ('support_phone', '918806641993')
on conflict (key) do update set value = excluded.value, updated_at = now();
