-- BP control over time for people in care: per calendar month, people on BP
-- medicine with BP measured at a visit that month (their last such visit),
-- and how many were below the shared control threshold.
create or replace table marts.fct_bp_control as
with v as (
  select v.*, p.age_band as cohort_age_band
  from intermediate.int_visits v
  join intermediate.int_person_status p using (member_id)
  where v.on_bp_meds and v.bp_measured
  qualify row_number() over (partition by v.member_id, v.visit_month order by v.visit_at desc) = 1
)
select
  visit_month as month,
  ward_id,
  sex,
  cohort_age_band as age_band,
  count(*) as on_bp_meds_measured,
  count(*) filter (where bp_controlled) as bp_controlled,
  round(avg(sbp), 1) as mean_sbp,
  round(avg(dbp), 1) as mean_dbp
from v
group by all
order by all;
