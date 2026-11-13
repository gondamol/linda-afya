-- Make cloud sync robust to device-local ward ids.
--
-- Wards are seeded per-device with random ids that don't exist in the cloud
-- wards table, so a foreign key on ward_id rejects user/member upserts. Drop
-- the FK constraints (keep ward_id as a plain uuid). This unblocks sync for any
-- client version. A canonical, server-side ward list can be reconciled later.

alter table community_members drop constraint if exists community_members_ward_id_fkey;
alter table users drop constraint if exists users_ward_id_fkey;
