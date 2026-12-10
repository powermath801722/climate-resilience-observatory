-- MUST FAIL: 01_catalog.sql
grant insert, update, delete on public.user_roles to service_role;
