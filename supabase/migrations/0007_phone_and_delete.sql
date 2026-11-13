-- Two changes:
--
-- 1) Drop the unique constraint on users.phone. A CHP's Supabase auth uid can
--    change (account recreated), which leaves a prior users row with the same
--    phone under a defunct id; upsert-on-id then trips users_phone_key. The
--    stable identity is the id (= auth.uid()); phone need not be unique in the
--    cloud.
--
-- 2) Allow supervisors/admins to DELETE members and assessments (CHPs can
--    already delete their own via the existing owner ALL policy).

alter table users drop constraint if exists users_phone_key;

create policy members_supervisor_delete on community_members for delete to authenticated
  using (current_role_name() in ('supervisor','admin'));

create policy assessments_supervisor_delete on assessments for delete to authenticated
  using (current_role_name() in ('supervisor','admin'));
