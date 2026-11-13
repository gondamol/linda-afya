-- Make cloud sync order-independent.
--
-- Offline sync pushes rows as independent upserts in arbitrary order, so FKs
-- that require parent-before-child insertion (assessment→member, child→user)
-- reject otherwise-valid rows purely on ordering. Drop those FKs; integrity is
-- enforced at the application layer (the local store is the source of truth and
-- backfills every referenced row), and chp_id is additionally constrained by RLS
-- (chp_id = auth.uid()). PKs, uniques, and RLS policies are unchanged.

alter table assessments       drop constraint if exists assessments_member_id_fkey;
alter table assessments       drop constraint if exists assessments_chp_id_fkey;
alter table community_members drop constraint if exists community_members_chp_id_fkey;
