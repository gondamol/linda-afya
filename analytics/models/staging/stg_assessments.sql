-- Screening visits: latest version per id, typed, units fixed, bad rows sent
-- to staging.quarantine with a reason (never silently dropped).
--
-- Fixed and flagged (row kept):
--   bp_swapped_fixed  DBP > SBP and each value fits the other's range: swapped back
--   waist_converted   waist below the plausible cm range but plausible in inches: x 2.54
-- Quarantined (row removed, reason recorded):
--   orphan_member, future_date, implausible_bp, implausible_bmi,
--   implausible_waist, duplicate_visit
create or replace table staging._assessments_checked as
with latest as (
  select * from raw.assessments
  qualify row_number() over (partition by id order by updated_at desc) = 1
),
fixed as (
  select
    *,
    coalesce(dbp > sbp
      and dbp between {{ sbp_min }} and {{ sbp_max }}
      and sbp between {{ dbp_min }} and {{ dbp_max }}, false) as bp_swapped_fixed,
    coalesce(waist_cm < {{ waist_min }}
      and waist_cm * 2.54 between {{ waist_min }} and {{ waist_max }}, false) as waist_converted
  from latest
),
typed as (
  select
    id as assessment_id,
    member_id,
    chp_id,
    assessment_date::timestamp as visit_at,
    instrument_version,
    findrisc_score,
    cvd_risk_colour,
    case when bp_swapped_fixed then dbp else sbp end as sbp,
    case when bp_swapped_fixed then sbp else dbp end as dbp,
    has_dm,
    is_smoker,
    bmi,
    case when waist_converted then round(waist_cm * 2.54, 1) else waist_cm end as waist_cm,
    age_at_assessment,
    combined_risk_level,
    referral_made,
    coalesce(outcomes, '{}'::json) as outcomes,
    risk_factors,
    next_followup_at::timestamp as next_followup_at,
    created_at::timestamp as created_at,
    updated_at,
    bp_swapped_fixed,
    waist_converted
  from fixed
)
select
  t.*,
  case
    when m.member_id is null then 'orphan_member'
    when t.visit_at > t.updated_at + interval 1 day then 'future_date'
    when t.sbp is not null and (t.sbp not between {{ sbp_min }} and {{ sbp_max }}
      or t.dbp not between {{ dbp_min }} and {{ dbp_max }} or t.dbp >= t.sbp) then 'implausible_bp'
    when t.bmi not between {{ bmi_min }} and {{ bmi_max }} then 'implausible_bmi'
    when t.waist_cm not between {{ waist_min }} and {{ waist_max }} then 'implausible_waist'
  end as reason
from typed t
left join staging.stg_members m using (member_id);

-- The same visit saved twice: same person and readings within N minutes of
-- an earlier kept visit.
create or replace table staging._assessment_dups as
select assessment_id
from (
  select
    assessment_id,
    visit_at,
    lag(visit_at) over (partition by member_id, sbp, dbp order by visit_at, assessment_id) as prev_at
  from staging._assessments_checked
  where reason is null
)
where prev_at is not null and visit_at - prev_at < interval {{ duplicate_minutes }} minute;

create or replace table staging.stg_assessments as
select * exclude (reason)
from staging._assessments_checked
where reason is null
  and assessment_id not in (select assessment_id from staging._assessment_dups);
