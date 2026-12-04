-- One row per ward (latest version).
create or replace table staging.stg_wards as
select id as ward_id, name as ward_name, sub_county, county, updated_at
from raw.wards
qualify row_number() over (partition by id order by updated_at desc) = 1;
