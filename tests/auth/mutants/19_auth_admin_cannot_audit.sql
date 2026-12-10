-- MUST FAIL: 08_auth_role_paths.sql
revoke execute on function private.audit_write(uuid,text,text,text,text,text,jsonb) from supabase_auth_admin;
