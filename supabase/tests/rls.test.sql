-- Row Level Security tests. Run with scripts/test-rls.sh (applies
-- 00_supabase_stub.sql + all migrations to a throwaway Postgres first).
--
-- Each block impersonates a caller the same way PostgREST does: the JWT
-- subject in request.jwt.claim.sub, then SET ROLE authenticated / anon /
-- service_role. The first failed assertion aborts the run (ON_ERROR_STOP).

\set ON_ERROR_STOP on
\set QUIET on
\pset tuples_only on

\set chp_a   '''aaaaaaaa-0000-0000-0000-00000000000a'''
\set chp_b   '''bbbbbbbb-0000-0000-0000-00000000000b'''
\set sup     '''cccccccc-0000-0000-0000-00000000000c'''
\set pub_1   '''dddddddd-0000-0000-0000-00000000000d'''
\set pub_2   '''eeeeeeee-0000-0000-0000-00000000000e'''

-- ---------------------------------------------------------------------------
-- Harness
-- ---------------------------------------------------------------------------
create schema test;
grant usage on schema test to anon, authenticated, service_role;

create function test.ok(cond boolean, label text) returns void language plpgsql as $$
begin
  if cond is not true then
    raise exception 'FAIL: %', label;
  end if;
  raise notice 'ok - %', label;
end $$;

-- Passes if `stmt` raises (e.g. an RLS WITH CHECK violation).
create function test.fails(stmt text, label text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    raise notice 'ok - % (%)', label, sqlerrm;
    return;
  end;
  raise exception 'FAIL: % — statement succeeded but should have been rejected', label;
end $$;

-- Rows affected by a DML statement (RLS-filtered UPDATE/DELETE affect 0 rows
-- silently rather than erroring).
create function test.affected(stmt text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute stmt;
  get diagnostics n = row_count;
  return n;
end $$;

grant execute on all functions in schema test to anon, authenticated, service_role;

create function test.member(id uuid, chp uuid) returns void language sql as $$
  insert into community_members (id, study_id, chp_id, dob, sex)
  values (id, 'S-' || left(id::text, 8), chp, '1980-01-01', 'female')
$$;
create function test.assessment(id uuid, member uuid, chp uuid) returns void language sql as $$
  insert into assessments (id, member_id, chp_id, instrument_version, findrisc_score,
    cvd_risk_colour, has_dm, is_smoker, bmi, waist_cm, age_at_assessment, combined_risk_level)
  values (id, member, chp, 'test', 12, 'orange', false, false, 29.1, 98, 45, 'high')
$$;
create function test.danger(id uuid, member uuid, chp uuid) returns void language sql as $$
  insert into danger_sign_checks (id, member_id, chp_id, rules_version, signs, level, reasons, source_ids)
  values (id, member, chp, 'test', '{chest_pain}', 'URGENT_REFERRAL', '{target_organ_sign}', '{test}')
$$;
grant execute on all functions in schema test to anon, authenticated, service_role;

-- Auth accounts exist before profiles (as in Supabase).
insert into auth.users (id) values (:chp_a), (:chp_b), (:sup), (:pub_1), (:pub_2);

-- ===========================================================================
-- 1. Role escalation (0012)
-- ===========================================================================
select set_config('request.jwt.claim.sub', :chp_a, false);
set role authenticated;

insert into users (id, phone, role, name) values (:chp_a, '+254700000001', 'admin', 'CHP A');
select test.ok((select role from users where id = :chp_a) = 'chp',
  'self-insert with role=admin is stored as chp');

insert into users (id, phone, role, name) values (:chp_a, '+254700000001', 'supervisor', 'CHP A')
  on conflict (id) do update set role = excluded.role, name = excluded.name;
select test.ok((select role from users where id = :chp_a) = 'chp',
  'upsert (the app''s sync path) cannot raise role');

update users set role = 'admin' where id = :chp_a;
select test.ok((select role from users where id = :chp_a) = 'chp',
  'direct update cannot raise role');

update users set name = 'CHP A renamed' where id = :chp_a;
select test.ok((select name from users where id = :chp_a) = 'CHP A renamed',
  'non-role profile fields are still editable by the owner');

select test.fails(format($$insert into users (id, phone, role, name) values (%L, '+254700000002', 'chp', 'spoof')$$, :chp_b),
  'cannot create a profile row for another user');

reset role;
-- Privileged path (SQL editor / service role) can promote.
insert into users (id, phone, role, name) values (:sup, '+254700000003', 'chp', 'Supervisor');
update users set role = 'supervisor' where id = :sup;
select test.ok((select role from users where id = :sup) = 'supervisor',
  'postgres (SQL editor) can promote a user to supervisor');

select set_config('request.jwt.claim.sub', :sup, false);
set role authenticated;
insert into users (id, phone, role, name) values (:sup, '+254700000003', 'chp', 'Supervisor')
  on conflict (id) do update set role = excluded.role, name = excluded.name;
select test.ok((select role from users where id = :sup) = 'supervisor',
  'a real supervisor''s own sync upsert does not demote them');
reset role;

set role service_role;
update users set role = 'chp' where id = :sup;
update users set role = 'supervisor' where id = :sup;
select test.ok((select role from users where id = :sup) = 'supervisor',
  'service_role can change roles');
reset role;

-- ===========================================================================
-- 2. CHP data isolation
-- ===========================================================================
select set_config('request.jwt.claim.sub', :chp_b, false);
set role authenticated;
insert into users (id, phone, role, name) values (:chp_b, '+254700000002', 'chp', 'CHP B');
reset role;

select set_config('request.jwt.claim.sub', :chp_a, false);
set role authenticated;
select test.member('a0000000-0000-0000-0000-000000000001', :chp_a);
select test.assessment('a1000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', :chp_a);
select test.ok((select count(*) from community_members) = 1, 'CHP A sees own member');
select test.ok((select count(*) from assessments) = 1, 'CHP A sees own assessment');
select test.danger('a2000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', :chp_a);
select test.ok((select count(*) from danger_sign_checks) = 1, 'CHP A sees own danger-sign check');
select test.ok(test.affected($$update danger_sign_checks set referral_outcome = 'reached_care'$$) = 1,
  'CHP A can record the referral outcome on own check');
select test.fails(format($$select test.danger('a2000000-0000-0000-0000-000000000099', 'a0000000-0000-0000-0000-000000000001', %L)$$, :chp_b),
  'CHP A cannot insert a danger-sign check owned by CHP B');
select test.fails($$insert into danger_sign_checks (member_id, chp_id, rules_version, level)
  values ('a0000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-00000000000a', 'test', 'MAYBE')$$,
  'danger-sign level must be one of the three rule levels');
select test.fails(format($$select test.member('a0000000-0000-0000-0000-000000000099', %L)$$, :chp_b),
  'CHP A cannot insert a member owned by CHP B');
reset role;

select set_config('request.jwt.claim.sub', :chp_b, false);
set role authenticated;
select test.ok((select count(*) from community_members) = 0, 'CHP B cannot see CHP A''s members');
select test.ok((select count(*) from assessments) = 0, 'CHP B cannot see CHP A''s assessments');
select test.ok((select count(*) from users) = 1, 'CHP B sees only their own users row');
select test.ok(test.affected($$update assessments set referral_made = true$$) = 0,
  'CHP B cannot update CHP A''s assessments');
select test.ok((select count(*) from danger_sign_checks) = 0, 'CHP B cannot see CHP A''s danger-sign checks');
select test.ok(test.affected($$update danger_sign_checks set level = 'HOME_FOLLOW_UP'$$) = 0,
  'CHP B cannot downgrade CHP A''s danger-sign checks');
select test.ok(test.affected($$delete from danger_sign_checks$$) = 0,
  'CHP B cannot delete CHP A''s danger-sign checks');
select test.ok(test.affected($$delete from community_members$$) = 0,
  'CHP B cannot delete CHP A''s members');
reset role;

-- ===========================================================================
-- 3. Supervisor access
-- ===========================================================================
select set_config('request.jwt.claim.sub', :sup, false);
set role authenticated;
select test.ok((select count(*) from community_members) = 1, 'supervisor reads all members');
select test.ok((select count(*) from assessments) = 1, 'supervisor reads all assessments');
select test.ok((select count(*) from users) = 3, 'supervisor reads all user profiles');
select test.ok(test.affected($$update assessments set referral_made = true$$) = 0,
  'supervisor cannot edit a CHP''s assessments');
select test.ok((select count(*) from danger_sign_checks) = 1, 'supervisor reads all danger-sign checks');
select test.ok(test.affected($$update danger_sign_checks set level = 'HOME_FOLLOW_UP'$$) = 0,
  'supervisor cannot edit a CHP''s danger-sign checks');
select test.ok(test.affected($$delete from assessments$$) = 1, 'supervisor can delete assessments');
select test.ok(test.affected($$delete from danger_sign_checks$$) = 1, 'supervisor can delete danger-sign checks');
reset role;

-- ===========================================================================
-- 4. Anonymous callers
-- ===========================================================================
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select test.ok((select count(*) from community_members) = 0, 'anon sees no members');
select test.ok((select count(*) from danger_sign_checks) = 0, 'anon sees no danger-sign checks');
select test.ok((select count(*) from users) = 0, 'anon sees no users');
select test.ok((select count(*) from self_screens) = 0, 'anon sees no self-screens');
select test.fails($$insert into self_screens (id, user_id) values (gen_random_uuid(), 'dddddddd-0000-0000-0000-00000000000d')$$,
  'anon cannot write self-screens');
reset role;

-- ===========================================================================
-- 5. Public self-screen data (self_screens, push_subscriptions, sms_consents)
-- ===========================================================================
select set_config('request.jwt.claim.sub', :pub_1, false);
set role authenticated;
insert into self_screens (id, user_id, payload) values (gen_random_uuid(), :pub_1, '{"x":1}');
insert into push_subscriptions (user_id, endpoint, p256dh, auth) values (:pub_1, 'https://push/1', 'k', 'a');
insert into sms_consents (user_id, phone) values (:pub_1, '+254700000111');
select test.fails(format($$insert into self_screens (id, user_id) values (gen_random_uuid(), %L)$$, :pub_2),
  'user cannot write a self-screen for someone else');
select test.fails(format($$insert into sms_consents (user_id, phone) values (%L, '+254700000222')$$, :pub_2),
  'user cannot record SMS consent for someone else');
reset role;

select set_config('request.jwt.claim.sub', :pub_2, false);
set role authenticated;
select test.ok((select count(*) from self_screens) = 0, 'user cannot read others'' self-screens');
select test.ok((select count(*) from push_subscriptions) = 0, 'user cannot read others'' push subscriptions');
select test.ok((select count(*) from sms_consents) = 0, 'user cannot read others'' SMS consent/phone');
select test.ok(test.affected($$delete from self_screens$$) = 0, 'user cannot delete others'' self-screens');
select test.fails($$insert into push_subscriptions (user_id, endpoint, p256dh, auth)
                    values ('eeeeeeee-0000-0000-0000-00000000000e', 'https://push/1', 'k2', 'a2')
                    on conflict (endpoint) do update set user_id = excluded.user_id$$,
  'user cannot hijack another user''s push endpoint');
reset role;

-- ===========================================================================
-- 6. Server-only tables
-- ===========================================================================
set role service_role;
insert into sms_inbound (phone, text) values ('+254700000111', 'STOP');
reset role;

select set_config('request.jwt.claim.sub', :pub_1, false);
set role authenticated;
select test.ok((select count(*) from sms_inbound) = 0, 'sms_inbound is not readable with a user JWT');
select test.fails($$insert into sms_inbound (phone, text) values ('+254700000000', 'spoof')$$,
  'sms_inbound is not writable with a user JWT');
reset role;

set role service_role;
select test.ok((select count(*) from self_screens) = 1 and (select count(*) from sms_inbound) = 1,
  'service_role (server functions) reads across users');
reset role;


-- ===========================================================================
-- 7. updated_at (incremental-load key, migration 0014)
-- ===========================================================================
set role service_role;
select test.assessment('a1000000-0000-0000-0000-000000000077', 'a0000000-0000-0000-0000-000000000077', :chp_a);
update assessments set updated_at = '2000-01-01' where id = 'a1000000-0000-0000-0000-000000000077';
select test.ok((select updated_at from assessments where id = 'a1000000-0000-0000-0000-000000000077') > '2020-01-01',
  'updated_at is set by the database on every update, whatever the client sends');
select test.ok((select count(*) from assessments) > 0 and (select count(*) from assessments where updated_at is null) = 0,
  'every row has an updated_at');
reset role;

\echo 'All RLS tests passed.'
