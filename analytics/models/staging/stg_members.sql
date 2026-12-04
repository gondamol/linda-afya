-- One row per community member (latest version). No study_id, date of birth,
-- GPS, name or phone: they are never loaded.
create or replace table staging.stg_members as
select
  id as member_id,
  chp_id,
  ward_id,
  sex,
  consent_at::timestamp as consent_at,
  created_at::timestamp as created_at,
  updated_at
from raw.community_members
qualify row_number() over (partition by id order by updated_at desc) = 1;
