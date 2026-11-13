-- Comprehensive risk-factor capture (WHO STEPwise + social/economic/mobility
-- determinants). Stored as a flexible JSONB snapshot per assessment so the
-- variable set can grow without further migrations, while each visit's values
-- remain queryable for longitudinal and association analysis.

alter table assessments
  add column if not exists risk_factors jsonb not null default '{}'::jsonb;

-- GIN index supports querying/filtering on individual factors
-- (e.g. find assessments where risk_factors->>'insurance' = 'none').
create index if not exists idx_assessments_risk_factors
  on assessments using gin (risk_factors);
