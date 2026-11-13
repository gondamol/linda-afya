-- Auth bridge support. The app authenticates CHPs with Supabase Auth (synthetic
-- email derived from phone + PIN-derived password); the local PIN hash is not
-- used in the cloud, so pin_hash becomes nullable. Self-policies let an
-- authenticated user create and maintain their own profile row (id = auth.uid()),
-- which the supervisor role lookup (current_role_name) depends on.
--
-- DASHBOARD PREREQUISITE: Authentication → Email provider → turn OFF
-- "Confirm email", so synthetic addresses can sign in immediately.

alter table users alter column pin_hash drop not null;

create policy users_insert_self on users for insert to authenticated
  with check (id = auth.uid());

create policy users_update_self on users for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
