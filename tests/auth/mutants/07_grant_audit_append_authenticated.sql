-- MUST FAIL: 01_catalog.sql 05_audit_log.sql
grant execute on function public.audit_append(text,text,text,jsonb,uuid,text,text) to authenticated;
