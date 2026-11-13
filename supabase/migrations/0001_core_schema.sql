-- Afya Risk — core schema (Supabase / Postgres).
-- Mirrors the local Dexie store. PII (member name/phone) is intentionally
-- kept in a SEPARATE table from clinical data; de-identified exports join
-- only on study_id. Aligns with Kenya Data Protection Act 2019 + GDPR.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Reference: wards
-- ---------------------------------------------------------------------------
create table if not exists wards (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  sub_county  text not null,
  county      text not null
);

-- ---------------------------------------------------------------------------
-- Users: CHPs, supervisors, admins
-- ---------------------------------------------------------------------------
create table if not exists users (
  id          uuid primary key default gen_random_uuid(),
  phone       text unique not null,
  role        text not null check (role in ('chp','supervisor','admin')),
  name        text not null,
  pin_hash    text not null,
  ward_id     uuid references wards(id),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Community members (de-identified clinical record)
-- ---------------------------------------------------------------------------
create table if not exists community_members (
  id          uuid primary key default gen_random_uuid(),
  study_id    text unique not null,
  chp_id      uuid not null references users(id),
  dob         date not null,
  sex         text not null check (sex in ('male','female')),
  ward_id     uuid references wards(id),
  gps_lat     double precision,
  gps_lng     double precision,
  consent_at  timestamptz,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Member PII — isolated. Excluded from all exports.
-- ---------------------------------------------------------------------------
create table if not exists member_pii (
  member_id   uuid primary key references community_members(id) on delete cascade,
  name        text not null,
  phone       text
);

-- ---------------------------------------------------------------------------
-- Assessments
-- ---------------------------------------------------------------------------
create table if not exists assessments (
  id                  uuid primary key default gen_random_uuid(),
  member_id           uuid not null references community_members(id),
  chp_id              uuid not null references users(id),
  assessment_date     timestamptz not null default now(),
  instrument_version  text not null,
  findrisc_score      smallint not null check (findrisc_score between 0 and 18),
  cvd_risk_colour     text not null check (cvd_risk_colour in ('green','yellow','orange','red','deepred')),
  sbp                 smallint,
  dbp                 smallint,
  has_dm              boolean not null,
  is_smoker           boolean not null,
  bmi                 numeric(4,1) not null,
  waist_cm            numeric(5,1) not null,
  age_at_assessment   smallint not null,
  combined_risk_level text not null check (combined_risk_level in ('low','elevated','high')),
  referral_made       boolean not null default false,
  referral_facility   text,
  created_at          timestamptz not null default now()
);

create index if not exists idx_members_chp on community_members(chp_id);
create index if not exists idx_members_ward on community_members(ward_id);
create index if not exists idx_assessments_member on assessments(member_id);
create index if not exists idx_assessments_chp on assessments(chp_id);
create index if not exists idx_assessments_risk on assessments(combined_risk_level);

-- ---------------------------------------------------------------------------
-- Row Level Security
--   * CHPs see only their own members/assessments.
--   * Supervisors/admins see all (ward-level aggregation in app).
--   * member_pii is readable only by the owning CHP and admins.
-- The anon key is therefore safe to ship in the client.
-- ---------------------------------------------------------------------------
alter table users               enable row level security;
alter table community_members   enable row level security;
alter table member_pii          enable row level security;
alter table assessments         enable row level security;
alter table wards               enable row level security;

-- Helper: current user's role from the users table.
create or replace function current_role_name() returns text language sql stable as $$
  select role from users where id = auth.uid()
$$;

-- Wards: readable by any authenticated user.
create policy wards_read on wards for select to authenticated using (true);

-- Users: a user can read their own row; supervisors/admins read all.
create policy users_self on users for select to authenticated
  using (id = auth.uid() or current_role_name() in ('supervisor','admin'));

-- Community members: owning CHP full access; supervisors/admins read.
create policy members_owner on community_members for all to authenticated
  using (chp_id = auth.uid()) with check (chp_id = auth.uid());
create policy members_supervisor_read on community_members for select to authenticated
  using (current_role_name() in ('supervisor','admin'));

-- PII: only the owning CHP or an admin.
create policy pii_owner on member_pii for all to authenticated
  using (
    exists (select 1 from community_members m
            where m.id = member_pii.member_id
              and (m.chp_id = auth.uid() or current_role_name() = 'admin'))
  )
  with check (
    exists (select 1 from community_members m
            where m.id = member_pii.member_id and m.chp_id = auth.uid())
  );

-- Assessments: owning CHP full access; supervisors/admins read.
create policy assessments_owner on assessments for all to authenticated
  using (chp_id = auth.uid()) with check (chp_id = auth.uid());
create policy assessments_supervisor_read on assessments for select to authenticated
  using (current_role_name() in ('supervisor','admin'));
