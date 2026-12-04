-- Risk at first screening by ward, sex and age band, for screening yield and
-- the equity check. Levels and chart colours are the app's own (computed on
-- the phone), so no threshold is re-implemented here.
create or replace table marts.fct_risk_profile as
select
  ward_id,
  sex,
  age_band,
  combined_risk_level,
  cvd_risk_colour,
  count(*) as people,
  count(*) filter (where referral_made) as referred_at_first_visit,
  round(avg(findrisc_score), 2) as mean_findrisc_score
from intermediate.int_visits
where visit_seq = 1
group by all
order by all;
