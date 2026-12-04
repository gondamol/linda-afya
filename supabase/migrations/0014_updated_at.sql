-- updated_at on every synced table: when the row last changed on the server.
-- The analytics pipeline (analytics/) loads incrementally on this column, so a
-- re-run only reads rows changed since the last load.
--
-- Set by the database, not the client: a default on insert and a trigger on
-- update, so a phone with a wrong clock cannot move it. Existing rows get the
-- migration time.

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['wards', 'users', 'community_members', 'assessments', 'danger_sign_checks'] loop
    execute format('alter table %I add column if not exists updated_at timestamptz not null default now()', t);
    execute format('drop trigger if exists %I on %I', t || '_set_updated_at', t);
    execute format(
      'create trigger %I before update on %I for each row execute function set_updated_at()',
      t || '_set_updated_at', t
    );
    execute format('create index if not exists %I on %I (updated_at)', 'idx_' || t || '_updated_at', t);
  end loop;
end;
$$;
