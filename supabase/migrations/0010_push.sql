-- Web Push reminders for the public self-screening app (Phase 3). Stores each
-- consumer's push subscriptions (their own, RLS-scoped) and tracks when a
-- re-screen reminder was last sent so the dispatcher does not repeat it.

create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

alter table push_subscriptions enable row level security;

create policy push_subs_own_select on push_subscriptions
  for select using (user_id = auth.uid());
create policy push_subs_own_insert on push_subscriptions
  for insert with check (user_id = auth.uid());
create policy push_subs_own_update on push_subscriptions
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy push_subs_own_delete on push_subscriptions
  for delete using (user_id = auth.uid());

create index if not exists idx_push_subs_user on push_subscriptions (user_id);

-- Dedupe marker: the reminder dispatcher sets this after notifying, so a person
-- is reminded once per due date (not on every cron run).
alter table self_screens
  add column if not exists reminded_at timestamptz;
