-- One row per screened person: their care-cascade stage at the data cut-off,
-- and the dates that the follow-up indicators need. The stage rules mirror
-- careStage() in src/db/careCascade.ts (a test checks the totals agree):
--   controlled  latest visit on medicine and controlled on every treated
--               condition (BP below the shared threshold; diabetes control as
--               reported by the clinician)
--   treated     latest visit records BP or diabetes medicine
--   linked      any visit records reaching care (referralCompleted, medicine
--               or a confirmed diagnosis), or a danger-sign referral reached care
--   referred    any visit referred, or a danger-sign check at REFER_24H/URGENT
--   screened    everyone else with a visit or a danger-sign check
create or replace table intermediate.int_person_status as
with people as (
  select member_id from staging.stg_assessments
  union
  select member_id from staging.stg_danger_checks
),
vis as (
  select
    member_id,
    min(visit_at) as first_visit_at,
    arg_min(age_band, visit_at) as first_age_band,
    bool_or(combined_risk_level in ('elevated', 'high')) as ever_at_risk,
    bool_or(referral_made) as referred_by_visit,
    min(visit_at) filter (where referral_made) as first_visit_referral_at,
    bool_or(referral_completed or on_bp_meds or on_dm_meds or confirmed_htn or confirmed_dm) as linked_by_visit,
    min(visit_at) filter (where referral_completed or on_bp_meds or on_dm_meds or confirmed_htn or confirmed_dm) as first_visit_linked_at,
    count(*) as visits
  from intermediate.int_visits
  group by member_id
),
chk as (
  select
    member_id,
    min(check_at) as first_check_at,
    bool_or(level <> 'HOME_FOLLOW_UP') as referred_by_check,
    min(check_at) filter (where level <> 'HOME_FOLLOW_UP') as first_check_referral_at,
    bool_or(referral_outcome = 'reached_care') as reached_care,
    min(outcome_at) filter (where referral_outcome = 'reached_care') as first_reached_at
  from staging.stg_danger_checks
  group by member_id
),
latest as (
  select * from intermediate.int_visits where is_latest
),
s as (
  select
    p.member_id,
    m.ward_id,
    m.sex,
    coalesce(vis.first_age_band, 'unknown') as age_band,
    least(vis.first_visit_at, chk.first_check_at) as first_screen_at,
    coalesce(vis.visits, 0) as visits,
    coalesce(vis.ever_at_risk, false) as ever_at_risk,
    coalesce(vis.referred_by_visit, false) or coalesce(chk.referred_by_check, false) as ever_referred,
    least(vis.first_visit_referral_at, chk.first_check_referral_at) as first_referral_at,
    coalesce(vis.linked_by_visit, false) or coalesce(chk.reached_care, false) as ever_linked,
    least(vis.first_visit_linked_at, chk.first_reached_at) as first_linked_at,
    latest.visit_at as latest_visit_at,
    latest.next_followup_at as latest_next_followup_at,
    coalesce(latest.on_bp_meds, false) as latest_on_bp_meds,
    latest.bp_controlled as latest_bp_controlled,
    coalesce(latest.on_bp_meds or latest.on_dm_meds, false) as treated,
    coalesce(
      (latest.on_bp_meds or latest.on_dm_meds)
      and (not latest.on_bp_meds or coalesce(latest.bp_controlled, false))
      and (not latest.on_dm_meds or coalesce(latest.dm_controlled_reported, false)),
      false
    ) as controlled
  from people p
  join staging.stg_members m using (member_id)
  left join vis using (member_id)
  left join chk using (member_id)
  left join latest using (member_id)
)
select
  s.*,
  date_trunc('month', s.first_screen_at)::date as cohort_month,
  case
    when controlled then 'controlled'
    when treated then 'treated'
    when ever_linked then 'linked'
    when ever_referred then 'referred'
    else 'screened'
  end as care_stage,
  case
    when controlled then 4
    when treated then 3
    when ever_linked then 2
    when ever_referred then 1
    else 0
  end as stage_rank,
  (
    select min(v.visit_at) from intermediate.int_visits v
    where v.member_id = s.member_id and v.visit_at > s.first_referral_at
  ) as next_visit_after_referral_at
from s;
