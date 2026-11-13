-- Public self-screening cloud sync (Phase 3). Lets a member of the public who
-- creates an account back up and sync their OWN self-screens across devices and
-- receive re-screen reminders. Strict per-user Row Level Security: a user can
-- only ever see or change their own rows (user_id = auth.uid()).
--
-- This is separate from the CHP/community-member data (assessments etc.). It
-- holds the consumer's own screening history under their own account.
--
-- One-time Supabase setup for the public app:
--   • Authentication → Email provider: enable Email sign-ups. If you keep
--     "Confirm email" ON, the app will show a "check your email" state on
--     sign-up; if OFF, sign-up signs the user straight in.

create table if not exists self_screens (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  next_screen_at timestamptz,
  payload jsonb not null default '{}'::jsonb
);

alter table self_screens enable row level security;

create policy self_screens_own_select on self_screens
  for select using (user_id = auth.uid());
create policy self_screens_own_insert on self_screens
  for insert with check (user_id = auth.uid());
create policy self_screens_own_update on self_screens
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy self_screens_own_delete on self_screens
  for delete using (user_id = auth.uid());

create index if not exists idx_self_screens_user on self_screens (user_id);
-- Supports the reminder dispatcher's "who is due" scan (see the push job).
create index if not exists idx_self_screens_due on self_screens (next_screen_at);
