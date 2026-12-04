-- Follow-up after referral, by ward, referral month, sex and age band.
--   time to follow-up: first referral → next visit
--   time to linkage:   first referral → first record of reaching care, for
--                      people not already in care when first referred
--   lost to follow-up: referred, not linked, next visit due more than the
--                      shared grace period before the cut-off, no later visit
create or replace table marts.fct_followup as
select
  ward_id,
  date_trunc('month', first_referral_at)::date as referral_month,
  sex,
  age_band,
  count(*) as referred,
  count(next_visit_after_referral_at) as followed_up,
  median(date_diff('day', first_referral_at, next_visit_after_referral_at)) as median_days_to_followup,
  count(*) filter (where ever_linked) as linked,
  count(*) filter (where first_linked_at > first_referral_at) as linked_after_referral,
  median(date_diff('day', first_referral_at, first_linked_at)) filter (where first_linked_at > first_referral_at) as median_days_to_linkage,
  count(*) filter (
    where not ever_linked
      and latest_next_followup_at + interval {{ ltfu_grace_days }} day < timestamp '{{ cutoff }}'
  ) as lost_to_followup
from intermediate.int_person_status
where ever_referred
group by all
order by all;
