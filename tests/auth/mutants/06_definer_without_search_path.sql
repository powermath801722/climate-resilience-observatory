-- MUST FAIL: 01_catalog.sql
create function public.helper_nopath() returns int language sql security definer as 'select 1';
revoke all on function public.helper_nopath() from public, anon, authenticated, service_role;
