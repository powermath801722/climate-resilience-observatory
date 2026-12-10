-- MUST FAIL: 01_catalog.sql 02_roles_rls.sql
create function public.promote(p_uid uuid) returns void language sql security definer set search_path = '' as
$$ update public.user_roles set role = 'super_admin' where user_id = p_uid $$;
grant execute on function public.promote(uuid) to authenticated;
