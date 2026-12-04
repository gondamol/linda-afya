-- Diabetes control over time for people in care: per calendar month, people
-- on diabetes medicine at a visit that month, how many had control reported
-- by a clinician, and how many were reported controlled. Finger-prick
-- readings from danger-sign checks are summarised beside them (median only:
-- they are not fasting values, so no control threshold is applied).
create or replace table marts.fct_glucose_control as
with v as (
  select v.*, p.age_band as cohort_age_band
  from intermediate.int_visits v
  join intermediate.int_person_status p using (member_id)
  where v.on_dm_meds
  qualify row_number() over (partition by v.member_id, v.visit_month order by v.visit_at desc) = 1
),
visits as (
  select
    visit_month as month,
    ward_id,
    sex,
    cohort_age_band as age_band,
    count(*) as on_dm_meds,
    count(*) filter (where dm_controlled_reported is not null) as dm_control_reported,
    count(*) filter (where dm_controlled_reported) as dm_controlled
  from v
  group by all
),
readings as (
  select
    date_trunc('month', c.check_at)::date as month,
    p.ward_id,
    p.sex,
    p.age_band,
    count(*) as glucose_readings,
    round(median(c.glucose_mmol), 1) as median_glucose_mmol
  from staging.stg_danger_checks c
  join intermediate.int_person_status p using (member_id)
  where c.glucose_mmol is not null
  group by all
)
select
  coalesce(v.month, r.month) as month,
  coalesce(v.ward_id, r.ward_id) as ward_id,
  coalesce(v.sex, r.sex) as sex,
  coalesce(v.age_band, r.age_band) as age_band,
  coalesce(v.on_dm_meds, 0) as on_dm_meds,
  coalesce(v.dm_control_reported, 0) as dm_control_reported,
  coalesce(v.dm_controlled, 0) as dm_controlled,
  coalesce(r.glucose_readings, 0) as glucose_readings,
  r.median_glucose_mmol
from visits v
full outer join readings r
  on v.month = r.month and v.ward_id = r.ward_id and v.sex = r.sex and v.age_band = r.age_band
order by all;
