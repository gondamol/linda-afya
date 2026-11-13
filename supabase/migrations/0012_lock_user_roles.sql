-- SECURITY FIX: stop users from granting themselves supervisor/admin.
--
-- 0003 added users_insert_self / users_update_self, which only check
-- id = auth.uid(). The client upserts its own profile row on every cloud
-- sign-in (src/db/supabaseAuth.ts → ensureCloudSession) INCLUDING `role`, and
-- the Register screen lets anyone pick "supervisor". So any signed-up account
-- could write role = 'supervisor' or 'admin' and then, through the
-- *_supervisor_read / *_supervisor_delete / pii_owner policies, read and delete
-- every CHP's community members and assessments (and, as admin, member_pii).
--
-- Fix: `role` is now server-controlled. For requests made with a user JWT
-- (Postgres role `authenticated` or `anon`):
--   • INSERT  → role is forced to 'chp'
--   • UPDATE  → role keeps its previous value
-- The value is coerced rather than rejected so existing app versions, which
-- send `role` on every upsert, keep syncing without errors.
--
-- Privileged contexts are unaffected: the service role (server functions) and
-- the SQL editor / migrations (postgres) can still set any role. To promote:
--   update public.users set role = 'supervisor' where phone = '+2547XXXXXXXX';
--
-- AFTER DEPLOYING, audit existing elevated accounts — any created before this
-- fix may have self-assigned their role:
--   select id, phone, name, role, created_at from public.users
--   where role in ('supervisor', 'admin') order by created_at;

create or replace function public.users_guard_role() returns trigger
  language plpgsql
  -- SECURITY INVOKER (the default) on purpose: current_user must be the
  -- caller's role, not the function owner, for the check below to work.
  set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.role := 'chp';
    else
      new.role := old.role;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists users_guard_role on public.users;
create trigger users_guard_role
  before insert or update of role on public.users
  for each row execute function public.users_guard_role();
