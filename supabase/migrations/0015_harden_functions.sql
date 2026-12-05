-- Hardening flagged by the Supabase security advisor on a fresh project.
--
-- 1. set_updated_at (0014) ran with the caller's search_path. Pin it.
-- 2. current_role_name() is SECURITY DEFINER (0004, to avoid RLS recursion)
--    and was executable by anon via /rest/v1/rpc. It only returns the
--    caller's own role, but signed-out callers have no use for it. RLS
--    policies run it as the signed-in user, so authenticated keeps EXECUTE.
--
-- sms_inbound has RLS on and no policies on purpose: only the server
-- (service role) reads or writes it.

alter function public.set_updated_at() set search_path = public;

revoke execute on function public.current_role_name() from public;
revoke execute on function public.current_role_name() from anon;
grant execute on function public.current_role_name() to authenticated;
