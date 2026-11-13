-- Path B SMS — consumer (public self-screen) re-screen reminders via Africa's
-- Talking. Public self-screen users OWN their data in Supabase, so a server cron
-- may text those who explicitly CONSENTED and gave a phone number. Community
-- members screened by a CHP are NOT here — their phone numbers never leave the
-- device (Path A relays those CHP-side). STOP replies are honoured via the
-- inbound webhook (api/sms/inbound.ts), which uses the service role.

-- Dedupe marker, mirroring push `reminded_at`: set after an SMS reminder so a
-- person is texted once per due date, not on every cron run.
alter table self_screens
  add column if not exists sms_reminded_at timestamptz;

-- Per-user SMS consent + phone (their own row, RLS-scoped).
create table if not exists sms_consents (
  user_id uuid primary key references auth.users(id) on delete cascade,
  phone text not null,                 -- E.164, e.g. +2547XXXXXXXX
  lang text not null default 'sw',     -- 'sw' | 'en'
  opted_in boolean not null default true,
  opted_in_at timestamptz not null default now(),
  stopped_at timestamptz               -- set when they reply STOP / opt out
);
alter table sms_consents enable row level security;
create policy sms_consents_own on sms_consents
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Inbound STOP/START + delivery log, written by the AT webhook via the service
-- role only. No RLS policies → not readable by normal users (service role
-- bypasses RLS).
create table if not exists sms_inbound (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  text text not null,
  received_at timestamptz not null default now()
);
alter table sms_inbound enable row level security;
