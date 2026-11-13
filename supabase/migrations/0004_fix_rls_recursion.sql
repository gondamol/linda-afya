-- Fix infinite RLS recursion ("stack depth limit exceeded").
--
-- current_role_name() does `select role from users ...`, but it was a plain
-- function, so that read re-evaluated the users SELECT policy, which calls
-- current_role_name() again — unbounded recursion. Redefining it as
-- SECURITY DEFINER makes the role lookup run as the function owner and bypass
-- RLS, breaking the cycle. (search_path is pinned for safety.)

create or replace function current_role_name() returns text
  language sql stable security definer set search_path = public as $$
  select role from users where id = auth.uid()
$$;
