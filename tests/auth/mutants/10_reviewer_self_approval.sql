-- MUST FAIL: 04_submissions.sql
drop trigger submissions_guard on public.submissions;
drop policy submissions_review on public.submissions;
create policy submissions_review on public.submissions for update to authenticated
  using (status = 'pending' and ((select private.has_role(array['reviewer'])) or (select private.is_super_admin_mfa())))
  with check (status in ('approved','rejected'));
