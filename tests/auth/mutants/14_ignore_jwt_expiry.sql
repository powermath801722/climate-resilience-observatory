-- MUST FAIL: 02_roles_rls.sql 04_submissions.sql
create or replace function private.current_uid() returns uuid language sql stable set search_path = '' as 'select (select auth.uid())';
