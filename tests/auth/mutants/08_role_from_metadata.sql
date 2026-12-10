-- MUST FAIL: 03_signup.sql
create or replace function private.provision_new_user(p_uid uuid, p_meta jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id) values (p_uid) on conflict do nothing;
  insert into public.user_roles (user_id, role) values (p_uid, coalesce(p_meta ->> 'role', 'user')) on conflict do nothing;
end $$;
