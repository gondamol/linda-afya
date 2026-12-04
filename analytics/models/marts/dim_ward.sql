-- Wards with their CHP count and people screened.
create or replace table marts.dim_ward as
select
  w.ward_id,
  w.ward_name,
  w.sub_county,
  w.county,
  (select count(*) from staging.stg_chps c where c.ward_id = w.ward_id) as chps,
  (select count(*) from intermediate.int_person_status p where p.ward_id = w.ward_id) as people_screened
from staging.stg_wards w
order by w.ward_name;
