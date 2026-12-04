-- One row per person per screening visit, with the outcome fields unpacked.
create or replace table intermediate.int_visits as
select
  v.assessment_id,
  v.member_id,
  v.chp_id,
  m.ward_id,
  m.sex,
  v.visit_at,
  date_trunc('month', v.visit_at)::date as visit_month,
  v.age_at_assessment,
  case
    when v.age_at_assessment < 30 then '18-29'
    when v.age_at_assessment < 45 then '30-44'
    when v.age_at_assessment < 60 then '45-59'
    else '60+'
  end as age_band,
  v.findrisc_score,
  v.cvd_risk_colour,
  v.combined_risk_level,
  v.referral_made,
  v.sbp,
  v.dbp,
  v.bmi,
  v.waist_cm,
  v.sbp is not null and v.dbp is not null as bp_measured,
  case
    when v.sbp is null or v.dbp is null then null
    else v.sbp < {{ bp_control_sbp_lt }} and v.dbp < {{ bp_control_dbp_lt }}
  end as bp_controlled,
  coalesce((v.outcomes ->> 'referralCompleted')::boolean, false) as referral_completed,
  coalesce((v.outcomes ->> 'onBpMeds')::boolean, false) as on_bp_meds,
  coalesce((v.outcomes ->> 'onDiabetesMeds')::boolean, false) as on_dm_meds,
  coalesce((v.outcomes ->> 'confirmedHypertension')::boolean, false) as confirmed_htn,
  coalesce((v.outcomes ->> 'confirmedDiabetes')::boolean, false) as confirmed_dm,
  (v.outcomes ->> 'diabetesControlled')::boolean as dm_controlled_reported,
  v.outcomes::varchar <> '{}' as outcomes_recorded,
  v.next_followup_at,
  v.bp_swapped_fixed,
  v.waist_converted,
  v.updated_at,
  date_diff('second', v.created_at, v.updated_at) / 3600.0 as sync_lag_hours,
  row_number() over (partition by v.member_id order by v.visit_at, v.assessment_id) as visit_seq,
  row_number() over (partition by v.member_id order by v.visit_at desc, v.assessment_id) = 1 as is_latest
from staging.stg_assessments v
join staging.stg_members m using (member_id);
