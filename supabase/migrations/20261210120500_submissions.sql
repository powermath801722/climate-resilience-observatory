-- Step 11, migration 5 of 5: submissions. researcher creates; reviewer approves or rejects but not their own;
-- super_admin may do all of it, with MFA (aal2) while app_settings.require_mfa_super_admin is true.
-- Every policy names an explicit role list (R1-a); no policy uses "role <> x" or a bare authenticated check.
-- Deliberate tightening (open decision for the owner): nobody, super_admin included, reviews their own submission.

create table public.submissions (
  id           uuid primary key default gen_random_uuid(),
  created_by   uuid not null references auth.users (id) on delete cascade,
  title        text not null check (length(title) between 1 and 200),
  body         text not null check (length(body) between 1 and 20000),                -- ADR-0010 size cap
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at   timestamptz not null default now(),
  reviewed_by  uuid,                                                                 -- no FK (B3b): attribution outlives the account, like audit_log.actor_user_id
  reviewed_at  timestamptz,
  review_note  text check (review_note is null or length(review_note) <= 2000)
);
create index submissions_created_by_idx on public.submissions (created_by);
create index submissions_pending_idx on public.submissions (created_at) where status = 'pending';

alter table public.submissions enable row level security;
alter table public.submissions force row level security;
revoke all on table public.submissions from public, anon, authenticated, service_role;
grant select, delete on table public.submissions to authenticated;
grant insert (created_by, title, body) on table public.submissions to authenticated;   -- V6: id and created_at are server-set
grant update (status, reviewed_by, reviewed_at, review_note) on table public.submissions to authenticated;
grant select on table public.submissions to service_role;

create policy submissions_select on public.submissions for select to authenticated
  using (created_by = (select private.current_uid())
         or (select private.has_role(array['reviewer', 'super_admin'])));

create policy submissions_insert on public.submissions for insert to authenticated
  with check (created_by = (select private.current_uid())
              and status = 'pending' and reviewed_by is null and reviewed_at is null and review_note is null
              and ((select private.has_role(array['researcher'])) or (select private.is_super_admin_mfa())));

create policy submissions_review on public.submissions for update to authenticated
  using (status = 'pending'
         and created_by <> (select private.current_uid())
         and ((select private.has_role(array['reviewer'])) or (select private.is_super_admin_mfa())))
  with check (status in ('approved', 'rejected')
              and reviewed_by = (select private.current_uid())
              and created_by <> (select private.current_uid()));

create policy submissions_delete on public.submissions for delete to authenticated
  using ((select private.is_super_admin_mfa()));

-- Second layer for updates (policies cannot compare OLD and NEW): content is immutable, the only legal change is
-- pending -> approved/rejected by a signed-in human reviewer who is not the author, and attribution is forced.
-- The server key has no uid, so it cannot approve or reject.
create function private.submissions_guard() returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare actor uuid := (select auth.uid());
begin
  if new.id <> old.id or new.created_by <> old.created_by or new.title <> old.title or new.body <> old.body
     or new.created_at <> old.created_at then
    raise exception 'submission content is immutable' using errcode = '42501';
  end if;
  if old.status <> 'pending' or new.status not in ('approved', 'rejected') then
    raise exception 'only pending submissions can be approved or rejected' using errcode = '42501';
  end if;
  if actor is null or actor = old.created_by then
    raise exception 'a submission must be reviewed by a signed-in person other than its author' using errcode = '42501';
  end if;
  if not ((select private.has_role(array['reviewer'])) or (select private.is_super_admin_mfa())) then
    raise exception 'role not permitted to review' using errcode = '42501';
  end if;
  new.reviewed_by := actor;
  new.reviewed_at := now();
  perform private.audit_write(actor, null, case new.status when 'approved' then 'submission.approve' else 'submission.reject' end,
    'submissions', new.id::text, null, jsonb_build_object('author', old.created_by));
  return new;
end $$;
revoke all on function private.submissions_guard() from public, anon, authenticated, service_role;
create trigger submissions_guard before update on public.submissions
  for each row execute function private.submissions_guard();

-- V7: a super_admin deleting a submission is audited. INVOKER trigger; audit_write is trigger-only.
create function private.submissions_audit_delete() returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  perform private.audit_write((select auth.uid()), null, 'submission.delete', 'submissions', old.id::text, null,
    jsonb_build_object('author', old.created_by));
  return old;
end $$;
revoke all on function private.submissions_audit_delete() from public, anon, authenticated, service_role;
create trigger submissions_audit_delete after delete on public.submissions
  for each row execute function private.submissions_audit_delete();
