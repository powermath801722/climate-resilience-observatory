-- MUST FAIL: 01_catalog.sql 02_roles_rls.sql
grant update on public.user_roles to authenticated;
create policy user_roles_upd on public.user_roles for update to authenticated using (true) with check (true);
