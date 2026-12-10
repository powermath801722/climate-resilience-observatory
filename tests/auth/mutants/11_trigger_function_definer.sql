-- MUST FAIL: 01_catalog.sql
alter function private.audit_immutable() security definer;
