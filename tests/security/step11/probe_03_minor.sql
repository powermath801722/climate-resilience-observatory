-- Vera minor findings V6, V7 (step 11), FLIPPED 2026-12-10 re-check: assertions describe the FIXED behaviour.
-- SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(7);
select tests.make_user_with_role('adm@test.invalid', 'super_admin', '00000000-0000-0000-0000-0000000000a1');
select tests.make_user_with_role('res@test.invalid', 'researcher',  '00000000-0000-0000-0000-0000000000c1');

-- V6: the researcher cannot choose created_at or id; the server sets them.
select tests.act_as('00000000-0000-0000-0000-0000000000c1');
select throws_ok($$insert into public.submissions (created_by, title, body, created_at)
  values ('00000000-0000-0000-0000-0000000000c1', 't', 'b', '2001-01-01')$$, '42501', null,
  'V6 fixed: researcher cannot backdate created_at');
select throws_ok($$insert into public.submissions (id, created_by, title, body)
  values ('10000000-0000-0000-0000-0000000000cc', '00000000-0000-0000-0000-0000000000c1', 't', 'b')$$, '42501', null,
  'V6 fixed: researcher cannot choose the id');
select lives_ok($$insert into public.submissions (created_by, title, body)
  values ('00000000-0000-0000-0000-0000000000c1', 't', 'b')$$, 'V6: an insert without those columns still works');
reset role;
select ok((select created_at > now() - interval '1 minute' from public.submissions limit 1),
  'V6: created_at is server time');
-- the reviewer path cannot rewrite created_at either (content immutability guard)
select tests.act_as('00000000-0000-0000-0000-0000000000a1', '{"aal":"aal2"}');
select throws_ok($$update public.submissions set created_at = '2001-01-01'$$, '42501', null,
  'V6: created_at is not updatable by an API role');

-- V7: super_admin deletes a submission; an audit row names the actor.
select is(tests.affected($$delete from public.submissions$$), 1, 'fixture: super_admin (aal2) deletes a submission');
reset role;
select is((select actor_user_id from public.audit_log where action = 'submission.delete'),
  '00000000-0000-0000-0000-0000000000a1'::uuid, 'V7 fixed: the deletion is audited with the human actor');
select * from finish();
rollback;
