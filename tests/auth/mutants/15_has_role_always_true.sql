-- MUST FAIL: 02_roles_rls.sql 04_submissions.sql
create or replace function private.has_role(allowed text[]) returns boolean language sql stable security definer set search_path = '' as 'select true';
