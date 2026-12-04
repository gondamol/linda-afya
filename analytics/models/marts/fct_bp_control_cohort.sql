-- BP control 3 and 6 months after starting BP medicine (indicators
-- bp_control_3m, bp_control_6m). Start = first visit recorded on BP medicine.
-- For each person and horizon, the measured visit closest to start + N months
-- within ± the shared window counts. People whose window closed before the
-- cut-off are eligible; those with no measured visit in it count as not
-- controlled (WHO HEARTS reporting); measured_in_window gives the
-- measured-only denominator.
create or replace table marts.fct_bp_control_cohort as
with starts as (
  select member_id, min(visit_at) as start_at
  from intermediate.int_visits
  where on_bp_meds
  group by member_id
),
windows as (
  select
    s.member_id,
    s.start_at,
    h.months,
    s.start_at + to_months(h.months) as target_at,
    s.start_at + to_months(h.months - {{ bp_window_months }}) as window_from,
    s.start_at + to_months(h.months + {{ bp_window_months }}) as window_to
  from starts s
  cross join (values (3), (6)) as h(months)
),
best as (
  select
    w.member_id,
    w.start_at,
    w.months,
    w.window_to,
    count(v.assessment_id) as measured_visits,
    arg_min(v.bp_controlled, abs(date_diff('day', w.target_at, v.visit_at))) as controlled_at_target
  from windows w
  left join intermediate.int_visits v
    on v.member_id = w.member_id
    and v.bp_measured
    and v.visit_at between w.window_from and w.window_to
  group by all
)
select
  p.ward_id,
  date_trunc('month', b.start_at)::date as start_month,
  p.sex,
  p.age_band,
  b.months as months_after_start,
  count(*) as eligible,
  count(*) filter (where b.measured_visits > 0) as measured_in_window,
  count(*) filter (where b.controlled_at_target) as controlled
from best b
join intermediate.int_person_status p using (member_id)
where b.window_to <= timestamp '{{ cutoff }}'
group by all
order by all;
