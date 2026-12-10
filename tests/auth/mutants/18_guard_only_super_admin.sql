-- MUST FAIL: 02_roles_rls.sql
create or replace function private.guard_user_roles() returns trigger language plpgsql security invoker set search_path = '' as $$
declare owner_name name;
begin
  select pg_get_userbyid(c.relowner) into owner_name from pg_catalog.pg_class c where c.oid = 'public.user_roles'::regclass;
  if ((tg_op in ('INSERT','UPDATE') and new.role = 'super_admin') or (tg_op in ('UPDATE','DELETE') and old.role = 'super_admin')) and current_user <> owner_name then
    raise exception 'super_admin rows are written by migrations or owner SQL only' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
