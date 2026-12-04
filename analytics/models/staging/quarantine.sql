-- Every row kept out of the models, with why. Nothing is dropped silently.
create or replace table staging.quarantine as
select
  'assessments' as source_table,
  assessment_id as row_id,
  reason,
  visit_at as event_at,
  updated_at
from staging._assessments_checked
where reason is not null
union all
select 'assessments', a.assessment_id, 'duplicate_visit', a.visit_at, a.updated_at
from staging._assessments_checked a
join staging._assessment_dups d using (assessment_id)
union all
select 'danger_sign_checks', check_id, reason, check_at, updated_at
from staging._danger_checked
where reason is not null;
