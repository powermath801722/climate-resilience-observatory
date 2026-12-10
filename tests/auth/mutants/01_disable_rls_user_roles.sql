-- MUST FAIL: 01_catalog.sql 02_roles_rls.sql
alter table public.user_roles no force row level security;
alter table public.user_roles disable row level security;
