-- One row per CHP (latest version). Names and phone numbers are never loaded.
create or replace table staging.stg_chps as
select id as chp_id, ward_id, created_at::timestamp as created_at, updated_at
from raw.users
where role = 'chp'
qualify row_number() over (partition by id order by updated_at desc) = 1;
