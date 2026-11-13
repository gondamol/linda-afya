-- Longitudinal engine (Phase 2): per-visit clinical outcomes and follow-up
-- scheduling. Outcomes (confirmed diagnoses, medication & adherence,
-- complications, remission) are a flexible JSONB snapshot like risk_factors, so
-- the set can grow without further migrations while staying queryable for
-- progression/remission analysis. next_followup_at drives "follow-up due"
-- views; null means "derive from the risk level on read".

alter table assessments
  add column if not exists outcomes jsonb not null default '{}'::jsonb;

alter table assessments
  add column if not exists next_followup_at timestamptz;

-- GIN index supports filtering on individual outcomes
-- (e.g. find assessments where outcomes->>'confirmedDiabetes' = 'true').
create index if not exists idx_assessments_outcomes
  on assessments using gin (outcomes);

-- Supports "who is due / overdue" range scans for the cohort dashboards.
create index if not exists idx_assessments_next_followup
  on assessments (next_followup_at);
