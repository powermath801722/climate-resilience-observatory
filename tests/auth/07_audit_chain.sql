-- audit_log hash chain and tamper detection. Fixtures are lives_ok calls and create no audit rows by other means, so a
-- broken chain trigger turns NAMED tests red instead of aborting the file. SHIM, not Supabase.
begin;
set local search_path = public, extensions;
select plan(11);

select tests.make_user('u@test.invalid', '{}', '{}', '00000000-0000-0000-0000-0000000000d1');   -- role user: no audit row
select tests.act_as_service();
select lives_ok($$select public.audit_append('job.enqueue')$$, 'chain fixture 1: append through the server function');
select lives_ok($$select public.audit_append('proposal.approve', 'change_proposals', 'p1', '{"n":1}')$$, 'chain fixture 2');
select lives_ok($$select public.audit_append('job.finish')$$, 'chain fixture 3');
reset role;

select is((select count(*)::int from public.audit_log), 3, 'chain: three rows exist');
select is((select count(*)::int from public.audit_log where length(row_hash) = 64), 3, 'chain: every row has a 64-hex-character hash');
select is((select array_agg(id order by id) from public.audit_log), array[1,2,3]::bigint[], 'chain: ids are gapless from 1');
select is((select count(*)::int from public.audit_log a join public.audit_log b on b.id = a.id + 1 where b.prev_hash = a.row_hash), 2, 'chain: each prev_hash equals the previous row_hash');
select is((select prev_hash from public.audit_log where id = 1), '', 'chain: the first row links to the empty genesis hash');
select is((select private.verify_audit_chain()), null::bigint, 'chain: verification passes on an untouched log');

-- tamper detection (the immutability trigger is bypassed only by session_replication_role, an owner/superuser setting)
savepoint s1;
set local session_replication_role = replica;
update public.audit_log set details = '{"forged":true}' where id = 2;
reset session_replication_role;
select is((select private.verify_audit_chain()), 2::bigint, 'tamper: an edited row is detected');
rollback to s1;
set local session_replication_role = replica;
delete from public.audit_log where id = 2;
reset session_replication_role;
select is((select private.verify_audit_chain()), 3::bigint, 'tamper: a deleted middle row is detected');

select * from finish();
rollback;
