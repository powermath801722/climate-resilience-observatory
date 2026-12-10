-- Sign-up trigger: server-side default role, metadata-forged role (R1-b). SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(11);

select tests.make_user('forged@test.invalid',
  '{"role":"super_admin","roles":["super_admin"],"user_role":"reviewer","full_name":"Alice"}',
  '{"role":"super_admin"}', '00000000-0000-0000-0000-0000000000f1');
select is((select role from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000f1'), 'user',
          'R1-b: sign-up with {"role":"super_admin"} in user and app metadata gets user');
select is((select count(*)::int from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000f1'), 1, 'exactly one role row');
select is((select display_name from public.profiles where user_id = '00000000-0000-0000-0000-0000000000f1'), 'Alice', 'profile created with display name');
select is((select count(*)::int from public.audit_log), 0, 'sign-up writes no audit_log row (no anonymous log growth)');

select tests.make_user('long@test.invalid', jsonb_build_object('name', repeat('x', 300)), '{}', '00000000-0000-0000-0000-0000000000f2');
select is((select length(display_name) from public.profiles where user_id = '00000000-0000-0000-0000-0000000000f2'), 100, 'display name is capped at 100 characters');
select tests.make_user('blank@test.invalid', '{"full_name":"   "}', '{}', '00000000-0000-0000-0000-0000000000f3');
select is((select display_name from public.profiles where user_id = '00000000-0000-0000-0000-0000000000f3'), null, 'blank display name becomes null');
select tests.make_user('nometa@test.invalid', '{}', '{}', '00000000-0000-0000-0000-0000000000f4');
select is((select role from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000f4'), 'user', 'sign-up with no metadata gets user');

-- the new user can read only their own rows
select tests.act_as('00000000-0000-0000-0000-0000000000f1');
select is((select count(*)::int from public.user_roles), 1, 'new user sees one role row');
select is((select count(*)::int from public.profiles), 1, 'new user sees one profile');
reset role;

-- cascade: deleting an auth user removes profile and role (also for a super_admin row, which runs as the owner)
update public.user_roles set role = 'super_admin' where user_id = '00000000-0000-0000-0000-0000000000f4';
select lives_ok($$delete from auth.users where id = '00000000-0000-0000-0000-0000000000f4'$$, 'deleting a user (even a super_admin) cascades');
select is((select count(*)::int from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000f4'), 0, 'role row removed by cascade');

select * from finish();
rollback;
