-- MUST FAIL: 01_catalog.sql 04_submissions.sql
drop policy submissions_select on public.submissions;
create policy submissions_select on public.submissions for select to authenticated using (true);
