-- Danger-sign checks: the deterministic adult danger-sign rules
-- (src/scoring/dangerSigns.ts) run by a CHP, with the referral level they
-- produced and what happened to the referral afterwards.
--
-- De-identified like `assessments`: linked to a community member by id only.
-- No names, phone numbers or free text are stored here.
--
-- RLS mirrors `assessments` exactly (0001 + 0007):
--   * owning CHP: full access to own rows (chp_id = auth.uid())
--   * supervisors/admins: read all, delete all, never edit

create table if not exists danger_sign_checks (
  id                uuid primary key default gen_random_uuid(),
  member_id         uuid not null,
  chp_id            uuid not null,
  -- Optional link to the screening visit this check was part of.
  assessment_id     uuid,
  check_date        timestamptz not null default now(),
  rules_version     text not null,
  pregnancy_status  text not null default 'unknown'
                    check (pregnancy_status in ('pregnant','postpartum','not_pregnant','unknown','not_applicable')),
  sbp               smallint,
  dbp               smallint,
  -- Finger-prick glucose as entered, plus the normalised mmol/L value.
  glucose_value     numeric(6,1),
  glucose_unit      text check (glucose_unit in ('mmol/L','mg/dL')),
  glucose_mmol      numeric(5,1),
  signs             text[] not null default '{}',
  level             text not null check (level in ('URGENT_REFERRAL','REFER_24H','HOME_FOLLOW_UP')),
  reasons           text[] not null default '{}',
  source_ids        text[] not null default '{}',
  referral_facility text,
  referral_outcome  text not null default 'pending'
                    check (referral_outcome in ('pending','reached_care','not_reached','not_referred')),
  outcome_at        timestamptz,
  created_at        timestamptz not null default now(),
  -- A unit is required whenever a reading is recorded.
  constraint danger_glucose_unit check (glucose_value is null or glucose_unit is not null)
);

create index if not exists idx_danger_member on danger_sign_checks(member_id);
create index if not exists idx_danger_chp on danger_sign_checks(chp_id);
create index if not exists idx_danger_level on danger_sign_checks(level);
create index if not exists idx_danger_outcome on danger_sign_checks(referral_outcome);

alter table danger_sign_checks enable row level security;

create policy danger_owner on danger_sign_checks for all to authenticated
  using (chp_id = auth.uid()) with check (chp_id = auth.uid());
create policy danger_supervisor_read on danger_sign_checks for select to authenticated
  using (current_role_name() in ('supervisor','admin'));
create policy danger_supervisor_delete on danger_sign_checks for delete to authenticated
  using (current_role_name() in ('supervisor','admin'));
