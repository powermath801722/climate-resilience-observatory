-- MUST FAIL: 01_catalog.sql 04_submissions.sql
grant insert (created_at, id) on public.submissions to authenticated;
