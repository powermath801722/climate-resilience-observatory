-- OWNER ONLY. Run in the Supabase dashboard SQL editor (runs as the table owner), never from the app.
-- Sets ONE existing, email-confirmed user to 'researcher', 'reviewer' or 'user' (use 'user' to revoke).
-- super_admin is NOT settable here: use promote-super-admin.sql. Nothing else, including the secret key, can write
-- public.user_roles (a trigger rejects every non-owner write). The change is audited by the user_roles trigger
-- (user id and database user only, never the email address).
--
-- How to use: edit the two lines marked EDIT, run the whole script, read the NOTICE.

do $$
declare
  v_email   text := 'person@example.invalid';       -- EDIT: the user's email (must be confirmed)
  v_role    text := 'reviewer';                      -- EDIT: user | researcher | reviewer
  v_uid     uuid;
  v_matches int;
begin
  if v_role not in ('user', 'researcher', 'reviewer') then
    raise exception 'role must be user, researcher or reviewer (super_admin has its own script)';
  end if;
  select count(*), (array_agg(u.id))[1] into v_matches, v_uid
  from auth.users u
  where lower(u.email) = lower(btrim(v_email)) and u.email_confirmed_at is not null and u.deleted_at is null;
  if v_matches <> 1 then
    raise exception 'expected exactly one confirmed user for that email, found %', v_matches;
  end if;
  if exists (select 1 from public.user_roles where user_id = v_uid and role = 'super_admin') then
    raise exception 'that user is super_admin; demotion is a deliberate separate action, not this script';
  end if;
  insert into public.user_roles (user_id, role) values (v_uid, v_role)
  on conflict (user_id) do update set role = excluded.role, granted_at = now();
  raise notice 'user % now has role % (audited by the user_roles trigger)', v_uid, v_role;
end $$;
