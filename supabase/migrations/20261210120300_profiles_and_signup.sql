-- Step 11, migration 3 of 5: profiles (display data only, NO role column) and the sign-up trigger.
-- R1-b: the default role is a literal in a SECURITY DEFINER trigger; raw_user_meta_data and raw_app_meta_data are
-- never read for a role. A sign-up that sends {"role":"super_admin"} gets 'user'.

create table public.profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or length(display_name) <= 100),
  created_at   timestamptz not null default now()
);
comment on table public.profiles is 'Display data only. No role column, no email (auth.users holds it).';

alter table public.profiles enable row level security;
alter table public.profiles force row level security;
revoke all on table public.profiles from public, anon, authenticated, service_role;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;         -- column grant: nothing else is editable
grant select on table public.profiles to service_role;

create policy profiles_select on public.profiles for select to authenticated
  using (user_id = (select private.current_uid()) or (select private.has_role(array['super_admin'])));
create policy profiles_update_own on public.profiles for update to authenticated
  using (user_id = (select private.current_uid()))
  with check (user_id = (select private.current_uid()));

-- RC2: the trigger function is SECURITY INVOKER; the privileged inserts are in a plain definer function that is not
-- reachable from the API (EXECUTE only for the owner and, if the role exists, supabase_auth_admin, the role that
-- inserts into auth.users on Supabase: UNVERIFIED against the live project; if wrong, sign-up fails closed and loudly).
-- It writes the literal role 'user'; it cannot write super_admin (RC1) and takes no role argument.
create function private.provision_new_user(p_uid uuid, p_meta jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  -- display name is cosmetic and client-supplied (Google sends full_name/name); trimmed and length-capped.
  insert into public.profiles (user_id, display_name)
  values (p_uid, left(nullif(btrim(coalesce(p_meta ->> 'full_name', p_meta ->> 'name', '')), ''), 100))
  on conflict (user_id) do nothing;
  insert into public.user_roles (user_id, role) values (p_uid, 'user') on conflict (user_id) do nothing;   -- literal
end $$;
revoke all on function private.provision_new_user(uuid, jsonb) from public, anon, authenticated, service_role;

create function private.handle_new_user() returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  perform private.provision_new_user(new.id, new.raw_user_meta_data);
  return new;
end $$;
revoke all on function private.handle_new_user() from public, anon, authenticated, service_role;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then
    grant usage on schema private to supabase_auth_admin;
    grant execute on function private.provision_new_user(uuid, jsonb) to supabase_auth_admin;
  end if;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();
