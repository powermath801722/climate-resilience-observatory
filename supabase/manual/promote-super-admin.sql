-- OWNER ONLY. Run in the Supabase dashboard SQL editor (runs as the table owner), never from the app.
-- Promotes ONE existing, email-confirmed user to super_admin and writes audit_log.
--
-- How to use: replace the email on the line marked EDIT, run the whole script, read the NOTICE.
-- Why this is the only path: a trigger on public.user_roles rejects every write to it from
-- any role but the table owner, including the secret key (step-10 follow-up C1, security review B1). No API route or RPC can do this.
-- The audit row (role.grant or role.change, written by the trigger on user_roles) stores the user id and the database
-- user, never the email address (the log is append-only). Re-running for an already-promoted user changes nothing.
-- After promoting: enrol MFA (TOTP) for this account; super_admin writes require aal2 by default.

do $$
declare
  v_email   text := 'owner@example.invalid';        -- EDIT: the email you signed up with (must be confirmed)
  v_uid     uuid;
  v_matches int;
begin
  select count(*), (array_agg(u.id))[1] into v_matches, v_uid
  from auth.users u
  where lower(u.email) = lower(btrim(v_email))
    and u.email_confirmed_at is not null          -- never promote an unconfirmed address
    and u.deleted_at is null;

  if v_matches <> 1 then
    raise exception 'expected exactly one confirmed user for that email, found %', v_matches;
  end if;

  insert into public.user_roles (user_id, role) values (v_uid, 'super_admin')
  on conflict (user_id) do update set role = 'super_admin', granted_at = now();   -- the trigger audits it

  raise notice 'user % is now super_admin (audited by the user_roles trigger)', v_uid;
end $$;
