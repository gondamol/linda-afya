-- Care cascade: screened → at risk → referred → linked → treated → controlled,
-- by ward, cohort month (month of first screening), sex and age band at first
-- screening. Status is as of the data cut-off. Stages from referred on are
-- cumulative ("reached at least this stage"); at_risk is reported beside them.
create or replace table marts.fct_care_cascade as
select
  ward_id,
  cohort_month,
  sex,
  age_band,
  count(*) as screened,
  count(*) filter (where ever_at_risk) as at_risk,
  count(*) filter (where stage_rank >= 1) as referred,
  count(*) filter (where stage_rank >= 2) as linked,
  count(*) filter (where stage_rank >= 3) as treated,
  count(*) filter (where stage_rank >= 4) as controlled,
  count(*) filter (where latest_on_bp_meds and latest_bp_controlled is not null) as on_bp_meds_measured,
  count(*) filter (where latest_on_bp_meds and latest_bp_controlled) as bp_controlled
from intermediate.int_person_status
group by all
order by all;
