-- Catalog tests: they inspect pg_catalog, so a future migration that forgets a control turns them red without
-- anyone updating a table list. Run on the SHIM, not on Supabase. (test-strategy 4.2; Vera S4, R1-a, R1-c, RC1, RC2)
begin;
set local search_path = public, extensions;
select plan(45);

-- 1-3 RLS enabled and forced on every table in the app schemas
select is((select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname in ('public','private') and c.relkind in ('r','p') and not c.relrowsecurity), 0,
          'catalog 1: every table in public/private has RLS enabled');
select is((select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname in ('public','private') and c.relkind in ('r','p') and not c.relforcerowsecurity), 0,
          'catalog 1b: every table in public/private has RLS forced');
select is((select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname in ('public','private') and c.relkind in ('r','p')), 5,
          'catalog 1c: exactly the five step-11 tables exist (user_roles, audit_log, profiles, app_settings, submissions)');
select is((select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname in ('public','private') and c.relkind in ('r','p')
             and not exists (select 1 from pg_policy p where p.polrelid = c.oid)), 0,
          'catalog 1d: every table has at least one policy');

-- 4 views
select is((select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname in ('public','private') and c.relkind in ('v','m')
             and not coalesce(c.reloptions @> array['security_invoker=true'], false)), 0,
          'catalog 2: every view in public/private is security_invoker (none exist at step 11)');

-- 5 search_path
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','private')
             and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')), 0,
          'catalog 3: every function in public/private has a fixed search_path');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','private') and p.prosecdef
             and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c = 'search_path=""')), 0,
          'catalog 3b: every SECURITY DEFINER function pins search_path to empty');

-- RC2: no trigger function is SECURITY DEFINER
select is((select count(*)::int from pg_trigger t join pg_proc p on p.oid = t.tgfoid
           where not t.tgisinternal and p.prosecdef), 0,
          'RC2: no trigger function is SECURITY DEFINER');
select cmp_ok((select count(*)::int from pg_trigger t join pg_proc p on p.oid = t.tgfoid
               where not t.tgisinternal and not p.prosecdef), '>=', 8, 'RC2: the step-11 triggers exist and are SECURITY INVOKER');

-- S4: EXECUTE grants
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','private') and has_function_privilege('anon', p.oid, 'execute')), 0,
          'S4: anon has EXECUTE on no function in public/private');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','private')
             and (p.proacl is null or exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0))), 0,
          'S4: PUBLIC has EXECUTE on no function in public/private');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute')), 0,
          'S4: authenticated can call no function in the exposed schema public (no browser RPC at step 11)');
select is((select array_agg(p.proname::text order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'private' and has_function_privilege('authenticated', p.oid, 'execute')),
          array['aal2','audit_write','current_uid','has_role','is_super_admin','is_super_admin_mfa'],
          'S4: authenticated EXECUTE in private is exactly the policy helpers plus the trigger-only audit_write');
select is((select array_agg(n.nspname || '.' || p.proname::text order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','private') and has_function_privilege('service_role', p.oid, 'execute')),
          array['public.audit_append','private.audit_write'],
          'S4: service_role EXECUTE is exactly audit_append and the trigger-only audit_write');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'private' and p.proname in ('provision_new_user','verify_audit_chain','audit_row_hash')
             and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')
                  or has_function_privilege('service_role', p.oid, 'execute'))), 0,
          'S4: provisioning, chain verification and hashing are not callable by any API role');

-- RC1: nothing an API role can call writes user_roles; the provisioning function can only write the literal user role
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','private')
             and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')
                  or has_function_privilege('service_role', p.oid, 'execute'))
             and p.prosrc ~* '(insert\s+into|update|delete\s+from)\s+public\.user_roles'), 0,
          'RC1: no function callable by anon/authenticated/service_role writes user_roles');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','private') and p.prosrc ~* 'super_admin'
             and p.prosrc ~* '(insert\s+into|update|delete\s+from)\s+public\.user_roles'), 0,
          'RC1: no function in the schemas both mentions super_admin and writes user_roles');
select is((select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','private') and p.prosrc ~* '(insert\s+into|update|delete\s+from)\s+public\.user_roles'), 1,
          'RC1: exactly one function writes user_roles (provision_new_user, literal role user)');

-- table grants
select is((select count(*)::int from information_schema.role_table_grants
           where grantee = 'anon' and table_schema in ('public','private')), 0, 'anon has no table privilege anywhere');
select is((select count(*)::int from information_schema.role_table_grants
           where grantee in ('anon','authenticated','service_role') and table_schema in ('public','private')
             and privilege_type in ('TRUNCATE','TRIGGER','REFERENCES')), 0, 'no API role has TRUNCATE, TRIGGER or REFERENCES');
select is((select count(*)::int from information_schema.role_table_grants
           where grantee = 'authenticated' and table_schema = 'public'
             and table_name in ('user_roles','audit_log','app_settings')
             and privilege_type in ('INSERT','UPDATE','DELETE')), 0,
          'authenticated cannot write user_roles, audit_log or app_settings');
select is((select count(*)::int from information_schema.role_table_grants
           where grantee in ('authenticated','service_role') and table_name = 'audit_log'
             and privilege_type in ('INSERT','UPDATE','DELETE')), 0, 'audit_log: no INSERT/UPDATE/DELETE grant for any API role');
select is((select count(*)::int from information_schema.column_privileges
           where grantee = 'authenticated' and table_name = 'profiles' and privilege_type = 'UPDATE'
             and column_name <> 'display_name'), 0, 'profiles: only display_name is updatable by authenticated');
select is((select count(*)::int from pg_class c join pg_roles r on r.oid = c.relowner
           where r.rolname in ('anon','authenticated','service_role')
             and c.relnamespace in ('public'::regnamespace, 'private'::regnamespace)), 0,
          'no object in public/private is owned by anon, authenticated or service_role');

-- policies (R1-a)
select is((select count(*)::int from pg_policies where schemaname = 'public' and roles <> array['authenticated']::name[]), 0,
          'R1-a: every policy is TO authenticated only (none to public or anon)');
select is((select count(*)::int from pg_policies where schemaname = 'public'
           and (btrim(coalesce(qual,''),'()') = 'true' or btrim(coalesce(with_check,''),'()') = 'true')), 0,
          'R1-a: no policy is USING (true) or WITH CHECK (true)');
select is((select count(*)::int from pg_policies where schemaname = 'public'
           and coalesce(qual,'') || coalesce(with_check,'') ~* '(<>|!=)\s*''(viewer|user)''|not in'), 0,
          'R1-a: no policy uses a negative role test');
select is((select count(*)::int from pg_policies where schemaname = 'public' and tablename <> 'profiles'
           and coalesce(qual,'') || coalesce(with_check,'') !~ 'has_role|is_super_admin|current_uid'), 0,
          'R1-a: every policy outside profiles calls a role or identity helper');

-- R1-b / R1-c
select is((select count(*)::int from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name ilike '%role%'), 0,
          'R1-b: profiles has no role column');
select is((select pg_get_constraintdef(oid) from pg_constraint where conname = 'user_roles_role_check'),
          'CHECK ((role = ANY (ARRAY[''user''::text, ''researcher''::text, ''reviewer''::text, ''super_admin''::text])))',
          'R1-c: the role CHECK lists exactly user, researcher, reviewer, super_admin');
select is((select column_default from information_schema.columns where table_name = 'user_roles' and column_name = 'role'),
          '''user''::text', 'R1-b: the column default is the literal user');

-- B1: no API role can write user_roles; K2 pins on the sign-up provisioning function
select is((select count(*)::int from information_schema.role_table_grants
           where grantee in ('anon','authenticated','service_role') and table_schema = 'public' and table_name = 'user_roles'
             and privilege_type in ('INSERT','UPDATE','DELETE','TRUNCATE')), 0, 'B1: no API role has a write grant on user_roles');
select is((select array_agg(p.proname::text order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'private' and has_function_privilege('supabase_auth_admin', p.oid, 'execute')
             and not has_function_privilege('anon', p.oid, 'execute') and p.proname in ('provision_new_user','audit_write','verify_audit_chain','audit_row_hash','handle_new_user')),
          array['audit_write','provision_new_user'], 'B3/K2: supabase_auth_admin can execute provision_new_user and audit_write only');
select is((select pg_get_function_identity_arguments(p.oid) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'private' and p.proname = 'provision_new_user'), 'p_uid uuid, p_meta jsonb', 'K2: provision_new_user has exactly the signature (uuid, jsonb), no role argument');
select is((select (select array_agg(a.grantee::regrole::text order by a.grantee::regrole::text) from aclexplode(p.proacl) a)
           from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'private' and p.proname = 'provision_new_user'),
          array['postgres','supabase_auth_admin'], 'K2: provision_new_user ACL is exactly the owner and supabase_auth_admin');

select is((select array_agg(column_name::text order by column_name) from information_schema.column_privileges
           where grantee = 'authenticated' and table_name = 'submissions' and privilege_type = 'INSERT'),
          array['body','created_by','title'], 'V6: authenticated may insert only created_by, title and body into submissions');

-- triggers present
select has_trigger('public','user_roles','user_roles_guard','C1 trigger on user_roles');
select has_trigger('public','user_roles','user_roles_audit','audit trigger on user_roles');
select has_trigger('public','audit_log','audit_log_chain','hash-chain trigger on audit_log');
select has_trigger('public','audit_log','audit_log_no_change','append-only trigger on audit_log');
select has_trigger('public','audit_log','audit_log_no_truncate','no-truncate trigger on audit_log');
select has_trigger('public','app_settings','app_settings_guard','S9 trigger on app_settings');
select has_trigger('public','submissions','submissions_guard','review guard on submissions');
select has_trigger('public','submissions','submissions_audit_delete','V7: delete audit trigger on submissions');
select has_trigger('auth','users','on_auth_user_created','sign-up trigger on auth.users');

select * from finish();
rollback;
