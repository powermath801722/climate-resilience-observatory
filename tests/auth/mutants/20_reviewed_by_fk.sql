-- MUST FAIL: 08_auth_role_paths.sql
alter table public.submissions add constraint submissions_reviewed_by_fkey foreign key (reviewed_by) references auth.users (id) on delete set null;
