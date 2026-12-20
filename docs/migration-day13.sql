-- Day13: new WhatsApp support line. Settings values only: no schema change.
-- Additive and safe to re-run (upsert by key). Apply with: node scripts/db-migrate.mjs day13
--
-- Support chats go to +91 8806641993 with the fixed opening message. support_phone (Call links) and every
-- delivery/fee setting are NOT changed.

insert into public.settings (key, value) values
  ('whatsapp_number',  '918806641993'),
  ('whatsapp_prefill', 'Hi, I have a query.')
on conflict (key) do update set value = excluded.value, updated_at = now();
