-- submissions: role matrix, two-user isolation, reviewer approving own, anon, expired/absent JWT, MFA. SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(49);

select tests.make_user_with_role('adm@test.invalid', 'super_admin', '00000000-0000-0000-0000-0000000000a1');
select tests.make_user_with_role('rev@test.invalid', 'reviewer',    '00000000-0000-0000-0000-0000000000b1');
select tests.make_user_with_role('rev2@test.invalid','reviewer',    '00000000-0000-0000-0000-0000000000b2');
select tests.make_user_with_role('res1@test.invalid','researcher',  '00000000-0000-0000-0000-0000000000c1');
select tests.make_user_with_role('res2@test.invalid','researcher',  '00000000-0000-0000-0000-0000000000c2');
select tests.make_user_with_role('usr@test.invalid', 'user',        '00000000-0000-0000-0000-0000000000d1');
select tests.make_user('nor@test.invalid', '{}', '{}', '00000000-0000-0000-0000-0000000000e1');
delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000e1';   -- a user with no role row

-- fixtures written by the owner (bypasses RLS): one submission per author, plus one authored by the reviewer
insert into public.submissions (id, created_by, title, body) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000c1', 'r1 note', 'body 1'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000c2', 'r2 note', 'body 2'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000b1', 'reviewer own', 'body 3'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-0000000000c2', 'for admin', 'body 4'),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-0000000000a1', 'admin own', 'body 5');

-- anon
select tests.act_as_anon();
select throws_ok($$select * from public.submissions$$, '42501', null, 'anon cannot read submissions');
select throws_ok($$insert into public.submissions (created_by, title, body) values (gen_random_uuid(), 't', 'b')$$, '42501', null, 'anon cannot insert submissions');
reset role;

-- no JWT / expired JWT / no role row / plain user
select tests.act_as_no_jwt();
select is((select count(*)::int from public.submissions), 0, 'authenticated with no JWT claims reads nothing');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000b1', '{"exp":1}');
select is((select count(*)::int from public.submissions), 0, 'expired reviewer JWT reads nothing');
select is(tests.affected($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-000000000001'$$), 0, 'expired reviewer JWT cannot approve');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000e1');
select is((select count(*)::int from public.submissions), 0, 'user with no role row reads nothing');
select throws_ok($$insert into public.submissions (created_by, title, body) values ('00000000-0000-0000-0000-0000000000e1', 't', 'b')$$, '42501', null, 'user with no role row cannot insert');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000d1');
select is((select count(*)::int from public.submissions), 0, 'role user reads no submissions');
select throws_ok($$insert into public.submissions (created_by, title, body) values ('00000000-0000-0000-0000-0000000000d1', 't', 'b')$$, '42501', null, 'role user cannot create a submission');
select is(tests.affected($$delete from public.submissions$$), 0, 'role user cannot delete');
reset role;

-- researcher: creates, sees own only, two-user isolation
select tests.act_as('00000000-0000-0000-0000-0000000000c1');
select lives_ok($$insert into public.submissions (created_by, title, body) values ('00000000-0000-0000-0000-0000000000c1', 'new', 'new body')$$, 'researcher creates own submission');
select is((select count(*)::int from public.submissions), 2, 'researcher sees only their own two submissions');
select throws_ok($$insert into public.submissions (created_by, title, body) values ('00000000-0000-0000-0000-0000000000c2', 't', 'b')$$, '42501', null, 'researcher cannot create a submission as someone else');
select throws_ok($$insert into public.submissions (created_by, title, body, status) values ('00000000-0000-0000-0000-0000000000c1', 't', 'b', 'approved')$$, '42501', null, 'researcher cannot insert an already approved submission');
select throws_ok($$insert into public.submissions (created_by, title, body, reviewed_by) values ('00000000-0000-0000-0000-0000000000c1', 't', 'b', '00000000-0000-0000-0000-0000000000b1')$$, '42501', null, 'researcher cannot pre-fill reviewed_by');
select throws_ok($$insert into public.submissions (created_by, title, body, created_at) values ('00000000-0000-0000-0000-0000000000c1', 't', 'b', '2001-01-01')$$, '42501', null, 'V6: researcher cannot backdate created_at');
select throws_ok($$insert into public.submissions (id, created_by, title, body) values (gen_random_uuid(), '00000000-0000-0000-0000-0000000000c1', 't', 'b')$$, '42501', null, 'V6: researcher cannot choose the submission id');
select throws_ok($$insert into public.submissions (created_by, title, body) values ('00000000-0000-0000-0000-0000000000c1', '', 'b')$$, '23514', null, 'empty title rejected by CHECK');
select throws_ok($$insert into public.submissions (created_by, title, body) values ('00000000-0000-0000-0000-0000000000c1', 't', repeat('x', 20001))$$, '23514', null, 'body over 20000 characters rejected (ADR-0010 size cap)');
select is(tests.affected($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-000000000001'$$), 0, 'researcher cannot approve their own submission');
select throws_ok($$update public.submissions set title = 'edited' where id = '10000000-0000-0000-0000-000000000001'$$, '42501', null, 'researcher cannot edit content (no column grant)');
select is(tests.affected($$delete from public.submissions where id = '10000000-0000-0000-0000-000000000001'$$), 0, 'researcher cannot delete');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000c2');
select is((select count(*)::int from public.submissions where created_by = '00000000-0000-0000-0000-0000000000c1'), 0, 'two-user: res2 sees none of res1''s rows');
select is(tests.affected($$update public.submissions set status = 'rejected' where created_by = '00000000-0000-0000-0000-0000000000c1'$$), 0, 'two-user: res2 cannot update res1''s rows');
select is(tests.affected($$delete from public.submissions where created_by = '00000000-0000-0000-0000-0000000000c1'$$), 0, 'two-user: res2 cannot delete res1''s rows');
reset role;

-- reviewer
select tests.act_as('00000000-0000-0000-0000-0000000000b1');
select is((select count(*)::int from public.submissions), 6, 'reviewer reads all submissions');
select throws_ok($$insert into public.submissions (created_by, title, body) values ('00000000-0000-0000-0000-0000000000b1', 't', 'b')$$, '42501', null, 'reviewer cannot create submissions (not granted at step 11)');
select is(tests.affected($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-000000000003'$$), 0, 'reviewer cannot approve their OWN submission');
select is(tests.affected($$update public.submissions set status = 'rejected' where id = '10000000-0000-0000-0000-000000000003'$$), 0, 'reviewer cannot reject their OWN submission');
select is(tests.affected($$update public.submissions set status = 'approved', reviewed_by = '00000000-0000-0000-0000-0000000000b2' where id = '10000000-0000-0000-0000-000000000002'$$), 1, 'forged reviewed_by does not stick: attribution is forced to the caller');
select throws_ok($$update public.submissions set title = 'x' where id = '10000000-0000-0000-0000-000000000001'$$, '42501', null, 'reviewer cannot edit content');
select throws_ok($$update public.submissions set status = 'pending' where id = '10000000-0000-0000-0000-000000000001'$$, '42501', null, 'reviewer cannot set status back to pending (policy)');
select is(tests.affected($$update public.submissions set status = 'approved', review_note = 'ok' where id = '10000000-0000-0000-0000-000000000001'$$), 1, 'reviewer approves another person''s submission');
select is(tests.affected($$update public.submissions set status = 'rejected' where id = '10000000-0000-0000-0000-000000000001'$$), 0, 'an approved submission cannot be changed again');
select is(tests.affected($$delete from public.submissions$$), 0, 'reviewer cannot delete');
reset role;
select is((select reviewed_by from public.submissions where id = '10000000-0000-0000-0000-000000000002'), '00000000-0000-0000-0000-0000000000b1'::uuid, 'forged reviewed_by was replaced by the reviewer');
select is((select reviewed_by from public.submissions where id = '10000000-0000-0000-0000-000000000001'), '00000000-0000-0000-0000-0000000000b1'::uuid, 'reviewed_by is the reviewer');
select isnt((select reviewed_at from public.submissions where id = '10000000-0000-0000-0000-000000000001'), null, 'reviewed_at is set by the server');
select is((select actor_user_id from public.audit_log where action = 'submission.approve' and target_id = '10000000-0000-0000-0000-000000000001'), '00000000-0000-0000-0000-0000000000b1'::uuid, 'the approval is in audit_log with the reviewer as actor');

-- super_admin: needs MFA (aal2) while app_settings.require_mfa_super_admin is true; may not review own
select tests.act_as('00000000-0000-0000-0000-0000000000a1');                       -- aal1
select is((select count(*)::int from public.submissions), 6, 'super_admin (aal1) can read all submissions');
select is(tests.affected($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-000000000004'$$), 0, 'super_admin without MFA cannot approve');
select is(tests.affected($$delete from public.submissions where id = '10000000-0000-0000-0000-000000000004'$$), 0, 'super_admin without MFA cannot delete');
reset role;
select tests.act_as('00000000-0000-0000-0000-0000000000a1', '{"aal":"aal2"}');
select is(tests.affected($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-000000000004'$$), 1, 'super_admin with aal2 approves another person''s submission');
select is(tests.affected($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-000000000005'$$), 0, 'super_admin cannot approve their own submission (deliberate tightening)');
select is(tests.affected($$delete from public.submissions where id = '10000000-0000-0000-0000-000000000005'$$), 1, 'super_admin with aal2 can delete');
select is((select count(*)::int from public.audit_log where action = 'submission.delete' and target_id = '10000000-0000-0000-0000-000000000005'), 1, 'V7: the deletion is audited');
reset role;

-- server key: read only
select tests.act_as_service();
select is((select count(*)::int from public.submissions), 5, 'service_role can read');
select throws_ok($$update public.submissions set status = 'approved' where id = '10000000-0000-0000-0000-000000000003'$$, '42501', null, 'service_role cannot approve (no grant, and no signed-in human)');
select throws_ok($$insert into public.submissions (created_by, title, body) values ('00000000-0000-0000-0000-0000000000c1', 't', 'b')$$, '42501', null, 'service_role cannot insert');
reset role;

select * from finish();
rollback;
