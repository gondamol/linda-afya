-- CHP workload and data quality. chp_key is a stable surrogate (no names,
-- phones or account ids). Completeness: visits with BP measured and outcomes
-- recorded. Timeliness: visits on the server within 7 days.
create or replace table marts.dim_chp as
with q as (
  select a.chp_id, count(*) as quarantined_visits
  from staging.quarantine q
  join staging._assessments_checked a on q.row_id = a.assessment_id
  where q.source_table = 'assessments'
  group by a.chp_id
),
v as (
  select
    chp_id,
    count(distinct member_id) as people,
    count(*) as visits,
    count(distinct date_trunc('week', visit_at)) as active_weeks,
    avg(case when bp_measured and outcomes_recorded then 1 else 0 end) as completeness,
    avg(case when sync_lag_hours <= 168 then 1 else 0 end) as timeliness_7d,
    median(sync_lag_hours) as median_sync_lag_hours
  from intermediate.int_visits
  group by chp_id
)
select
  'CHP-' || lpad((row_number() over (order by c.chp_id))::varchar, 3, '0') as chp_key,
  c.ward_id,
  coalesce(v.people, 0) as people,
  coalesce(v.visits, 0) as visits,
  coalesce(v.active_weeks, 0) as active_weeks,
  round(coalesce(v.visits, 0) / nullif(v.active_weeks, 0), 2) as visits_per_active_week,
  round(v.completeness, 3) as completeness,
  round(v.timeliness_7d, 3) as timeliness_7d,
  round(v.median_sync_lag_hours, 1) as median_sync_lag_hours,
  coalesce(q.quarantined_visits, 0) as quarantined_visits
from staging.stg_chps c
left join v using (chp_id)
left join q using (chp_id)
order by chp_key;
