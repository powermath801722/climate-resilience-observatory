-- Step 11, migration 4 of 5: app_settings, the database half of the kill switch (ADR-0012, ADR-0015 item 3).
-- Fail closed: both agent flags default to false. Vera S9: a trigger enforces "no automatic resume" for every write
-- path (RPC, SQL editor UPDATE, anything else).
-- DEFERRED to the 12B migration (agent_jobs does not exist yet): on true -> false, cancel non-terminal jobs and fail
-- approved proposals without a PR, in the same transaction (ADR-0015 item 3). The 12B migration must redefine
-- private.app_settings_guard() to do so and add the pgTAP test (see supabase/README.md).

create table public.app_settings (
  id                      boolean primary key default true check (id),     -- exactly one row
  agents_enabled          boolean not null default false,
  proposals_enabled       boolean not null default false,
  require_mfa_super_admin boolean not null default true,                  -- C2: super_admin writes need aal2
  agents_resumed_at       timestamptz,                                    -- set by the trigger only
  updated_at              timestamptz not null default now(),
  updated_by              uuid
);
insert into public.app_settings (id) values (true);

alter table public.app_settings enable row level security;
alter table public.app_settings force row level security;
revoke all on table public.app_settings from public, anon, authenticated, service_role;
grant select on table public.app_settings to authenticated;               -- policy: super_admin only
grant select, update on table public.app_settings to service_role;        -- server reads every request; may stop agents
create policy app_settings_select on public.app_settings for select to authenticated
  using ((select private.has_role(array['super_admin'])));
-- No write policy and no write grant for authenticated: changes come from the server key or owner SQL, and from
-- super_admin RPCs added in step 12B (which must check is_super_admin_mfa() and write audit_log).

create function private.app_settings_guard() returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare actor uuid := (select auth.uid());
begin
  if tg_op = 'DELETE' then raise exception 'app_settings is a singleton' using errcode = '42501'; end if;

  -- S9: resume stamp is set by this trigger on every false -> true change and cannot be written directly.
  if old.agents_enabled = false and new.agents_enabled = true then
    new.agents_resumed_at := clock_timestamp();
  else
    new.agents_resumed_at := old.agents_resumed_at;
  end if;
  new.updated_at := now();
  new.updated_by := actor;

  if new.agents_enabled is distinct from old.agents_enabled then
    perform private.audit_write(actor, null, case when new.agents_enabled then 'kill_switch.resume' else 'kill_switch.stop' end,
      'app_settings', 'agents_enabled', null, jsonb_build_object('db_user', session_user));
  end if;
  if new.proposals_enabled is distinct from old.proposals_enabled then
    perform private.audit_write(actor, null, case when new.proposals_enabled then 'proposals.resume' else 'proposals.stop' end,
      'app_settings', 'proposals_enabled', null, jsonb_build_object('db_user', session_user));
  end if;
  if new.require_mfa_super_admin is distinct from old.require_mfa_super_admin then
    perform private.audit_write(actor, null, 'settings.mfa_change', 'app_settings', 'require_mfa_super_admin', null,
      jsonb_build_object('new', new.require_mfa_super_admin, 'db_user', session_user));
  end if;
  return new;
end $$;
revoke all on function private.app_settings_guard() from public, anon, authenticated, service_role;

create trigger app_settings_guard before update or delete on public.app_settings
  for each row execute function private.app_settings_guard();

-- Weakening MFA for super_admin is an owner action, not a server-key action. SECURITY INVOKER so current_user is the
-- caller (same pattern as the C1 trigger on user_roles). Trigger name sorts before app_settings_guard on purpose.
create function private.app_settings_owner_guard() returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare owner_name name;
begin
  select pg_get_userbyid(c.relowner) into owner_name from pg_catalog.pg_class c where c.oid = 'public.app_settings'::regclass;
  if new.require_mfa_super_admin is distinct from old.require_mfa_super_admin and current_user <> owner_name then
    raise exception 'require_mfa_super_admin may be changed by the table owner only' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function private.app_settings_owner_guard() from public, anon, authenticated, service_role;
create trigger app_settings_a_owner_guard before update on public.app_settings
  for each row execute function private.app_settings_owner_guard();
create trigger app_settings_no_truncate before truncate on public.app_settings
  for each statement execute function private.audit_immutable();
