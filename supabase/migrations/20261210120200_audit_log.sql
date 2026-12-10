-- Step 11, migration 2 of 5: audit_log (append-only, hash chain) and the audit trigger on user_roles.
-- data-architecture.md section 3 (audit_log), security-architecture T9, postgis-database skill step 6.
-- No row holds an email address or token: the log is append-only, so personal data could never be erased.

create table public.audit_log (
  id             bigint primary key,                       -- assigned by the chain trigger under a lock (gapless)
  at             timestamptz not null default now(),
  actor_user_id  uuid,                                     -- no FK: the log must outlive the user
  actor_agent    text check (actor_agent is null or length(actor_agent) <= 120),
  action         text not null check (action ~ '^[a-z_]+\.[a-z_]+$' and length(action) <= 60),
  target_table   text check (target_table is null or length(target_table) <= 60),
  target_id      text check (target_id is null or length(target_id) <= 120),
  request_ip     text check (request_ip is null or length(request_ip) <= 64),
  details        jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 8192),   -- ADR-0010 size rule
  prev_hash      text not null,
  row_hash       text not null
);

alter table public.audit_log enable row level security;
alter table public.audit_log force row level security;
revoke all on table public.audit_log from public, anon, authenticated, service_role;
grant select on table public.audit_log to authenticated;      -- policy limits it to super_admin
create policy audit_log_select on public.audit_log for select to authenticated
  using ((select private.has_role(array['super_admin'])));

-- Hash of one row: sha256 over the previous hash and every content column, in a fixed order.
create function private.audit_row_hash(r public.audit_log) returns text
language sql stable set search_path = ''
as $$
  select encode(sha256(convert_to(concat_ws('|',
    r.prev_hash, r.id::text, to_char(r.at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US'),
    coalesce(r.actor_user_id::text, ''), coalesce(r.actor_agent, ''), r.action, coalesce(r.target_table, ''),
    coalesce(r.target_id, ''), coalesce(r.request_ip, ''), r.details::text), 'UTF8')), 'hex')
$$;

-- Chain trigger: serialises writers with an advisory lock, then assigns id, prev_hash and row_hash.
create function private.audit_chain() returns trigger
language plpgsql security invoker set search_path = ''   -- RC2: runs as the writer, which is audit_write's owner
as $$
declare last_id bigint; last_hash text;
begin
  perform pg_advisory_xact_lock(7203801);
  select a.id, a.row_hash into last_id, last_hash from public.audit_log a order by a.id desc limit 1;
  new.id := coalesce(last_id, 0) + 1;
  new.prev_hash := coalesce(last_hash, '');
  new.row_hash := private.audit_row_hash(new);
  return new;
end $$;
create trigger audit_log_chain before insert on public.audit_log
  for each row execute function private.audit_chain();

-- Append-only: no update, delete or truncate, even for the owner (the owner can still disable the trigger; that is a
-- root-of-trust residual, and verify_audit_chain() below detects the edit afterwards).
create function private.audit_immutable() returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  raise exception 'audit_log is append-only' using errcode = '42501';
end $$;
create trigger audit_log_no_change before update or delete on public.audit_log
  for each row execute function private.audit_immutable();
create trigger audit_log_no_truncate before truncate on public.audit_log
  for each statement execute function private.audit_immutable();

-- Internal writer, used by INVOKER triggers in this schema (RC2: every trigger function is SECURITY INVOKER, so the
-- privileged insert lives here). EXECUTE is granted to the roles whose statements fire those triggers, so it refuses
-- any call that is not made from inside a trigger (pg_trigger_depth() > 0). It is in the unexposed private schema.
create function private.audit_write(p_actor uuid, p_agent text, p_action text, p_table text, p_target text,
                                    p_ip text, p_details jsonb) returns bigint
language plpgsql security definer set search_path = ''
as $$
declare new_id bigint;
begin
  if pg_trigger_depth() = 0 then
    raise exception 'audit_write may only be called from a trigger' using errcode = '42501';
  end if;
  insert into public.audit_log (actor_user_id, actor_agent, action, target_table, target_id, request_ip, details, prev_hash, row_hash)
  values (p_actor, p_agent, p_action, p_table, p_target, p_ip, coalesce(p_details, '{}'::jsonb), '', '')
  returning id into new_id;
  return new_id;
end $$;

-- Server-side writer for Netlify functions (supabase-js .rpc on the exposed schema). EXECUTE: service_role only.
-- The JWT-role guard is defence in depth in case a grant ever regresses.
create function public.audit_append(p_action text, p_target_table text default null, p_target_id text default null,
                                    p_details jsonb default '{}'::jsonb, p_actor_user_id uuid default null,
                                    p_actor_agent text default null, p_request_ip text default null) returns bigint
language plpgsql security definer set search_path = ''
as $$
declare new_id bigint;
begin
  if coalesce((select auth.jwt() ->> 'role'), '') in ('anon', 'authenticated') then
    raise exception 'audit_append is for the server key only' using errcode = '42501';
  end if;
  insert into public.audit_log (actor_user_id, actor_agent, action, target_table, target_id, request_ip, details, prev_hash, row_hash)
  values (p_actor_user_id, p_actor_agent, p_action, p_target_table, p_target_id, p_request_ip, coalesce(p_details, '{}'::jsonb), '', '')
  returning id into new_id;
  return new_id;
end $$;

-- Tamper check: returns the id of the first row whose link, hash or id sequence is wrong; null when intact.
-- Cannot detect deletion of the newest rows: the owner records the latest row_hash in the weekly STATUS ledger.
create function private.verify_audit_chain() returns bigint
language sql stable security definer set search_path = ''
as $$
  select min(s.id) from (
    select a.id, a.prev_hash, a.row_hash,
           lag(a.row_hash) over (order by a.id) as exp_prev,
           lag(a.id) over (order by a.id) as exp_prev_id,
           private.audit_row_hash(a) as calc
    from public.audit_log a
  ) s
  where s.prev_hash is distinct from coalesce(s.exp_prev, '')
     or s.row_hash <> s.calc
     or s.id <> coalesce(s.exp_prev_id, 0) + 1
$$;

do $$
declare f text;
begin
  foreach f in array array['private.audit_row_hash(public.audit_log)', 'private.audit_chain()', 'private.audit_immutable()',
      'private.audit_write(uuid,text,text,text,text,text,jsonb)', 'private.verify_audit_chain()',
      'public.audit_append(text,text,text,jsonb,uuid,text,text)'] loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f);
  end loop;
  grant execute on function public.audit_append(text,text,text,jsonb,uuid,text,text) to service_role;
  grant execute on function private.audit_write(uuid,text,text,text,text,text,jsonb) to authenticated, service_role;
  -- B3a: deleting an auth user fires the audit trigger as the Auth role (UNVERIFIED for the live project: the role name).
  if exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then
    grant usage on schema private to supabase_auth_admin;
    grant execute on function private.audit_write(uuid,text,text,text,text,text,jsonb) to supabase_auth_admin;
  end if;
end $$;

-- ---------------------------------------------------------------------------------------------------------------
-- Role changes are always audited (actor and time), except the default 'user' row created at sign-up (an anonymous
-- caller could otherwise grow the append-only log by creating accounts).
-- ---------------------------------------------------------------------------------------------------------------
create function private.audit_user_roles() returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and new.role = 'user' then return new; end if;
  if tg_op = 'UPDATE' and new.role = old.role then return new; end if;     -- no change, nothing to record
  perform private.audit_write(
    (select auth.uid()), null,
    case tg_op when 'INSERT' then 'role.grant' when 'UPDATE' then 'role.change' else 'role.revoke' end,
    'user_roles', coalesce(new.user_id, old.user_id)::text, null,
    jsonb_build_object('role_old', old.role, 'role_new', new.role, 'db_user', session_user));
  return coalesce(new, old);
end $$;
revoke all on function private.audit_user_roles() from public, anon, authenticated, service_role;
create trigger user_roles_audit after insert or update or delete on public.user_roles
  for each row execute function private.audit_user_roles();
