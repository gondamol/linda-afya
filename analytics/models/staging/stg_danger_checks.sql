-- Danger-sign checks: latest version per id, glucose normalised to mmol/L.
--   glucose_unit_fixed  saved as mmol/L but above the plausible mmol/L range:
--                       a mg/dL number, converted (/ 18)
-- Quarantined: orphan_member, implausible_glucose, implausible_bp.
create or replace table staging._danger_checked as
with latest as (
  select * from raw.danger_sign_checks
  qualify row_number() over (partition by id order by updated_at desc) = 1
),
typed as (
  select
    id as check_id,
    member_id,
    chp_id,
    assessment_id,
    check_date::timestamp as check_at,
    rules_version,
    pregnancy_status,
    sbp,
    dbp,
    glucose_value,
    glucose_unit,
    coalesce(glucose_unit = 'mmol/L' and glucose_value > {{ glucose_max }}, false) as glucose_unit_fixed,
    case
      when glucose_value is null then null
      when glucose_unit = 'mg/dL' or glucose_value > {{ glucose_max }} then round(glucose_value / {{ mgdl_per_mmol }}, 1)
      else glucose_value
    end as glucose_mmol,
    coalesce(signs, []) as signs,
    level,
    referral_outcome,
    outcome_at::timestamp as outcome_at,
    created_at::timestamp as created_at,
    updated_at
  from latest
)
select
  t.*,
  case
    when m.member_id is null then 'orphan_member'
    when t.glucose_mmol is not null and t.glucose_mmol not between {{ glucose_min }} and {{ glucose_max }} then 'implausible_glucose'
    when t.sbp is not null and (t.sbp not between {{ sbp_min }} and {{ sbp_max }}
      or t.dbp not between {{ dbp_min }} and {{ dbp_max }}) then 'implausible_bp'
  end as reason
from typed t
left join staging.stg_members m using (member_id);

create or replace table staging.stg_danger_checks as
select * exclude (reason) from staging._danger_checked where reason is null;
