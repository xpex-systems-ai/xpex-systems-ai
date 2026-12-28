-- Apply after G041 ONLY to a fresh, isolated database after approval.
BEGIN;
CREATE ROLE gx_quota_preview NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
CREATE ROLE gx_quota_production NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
CREATE ROLE gx_quota_local NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
CREATE ROLE gx_quota_cleanup NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
REVOKE ALL ON SCHEMA gx_quota_private FROM service_role;
REVOKE ALL ON gx_quota_private.buckets FROM service_role;
REVOKE ALL ON FUNCTION public.gx_quota_admit_v1(text,text) FROM service_role;
-- PostgREST exposes the public invoker RPC, not the private table.
-- Each role gets only its own scope. A trusted authenticator must map a verified
-- server access token to the appropriate role in an independently approved project.
DO $roles$
DECLARE r text; scope text; predicate text;
BEGIN
  FOREACH scope IN ARRAY ARRAY['preview','production','local'] LOOP
    r := 'gx_quota_'||scope;
    predicate := format('namespace LIKE %L',scope||'-%');
    EXECUTE format('GRANT USAGE ON SCHEMA gx_quota_private TO %I',r);
    EXECUTE format('GRANT SELECT, INSERT, DELETE ON gx_quota_private.buckets TO %I',r);
    EXECUTE format('GRANT UPDATE(count) ON gx_quota_private.buckets TO %I',r);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.gx_quota_admit_v1(text,text) TO %I',r);
    EXECUTE format('CREATE POLICY %I ON gx_quota_private.buckets FOR SELECT TO %I USING (%s)',r||'_read',r,predicate);
    EXECUTE format('CREATE POLICY %I ON gx_quota_private.buckets FOR INSERT TO %I WITH CHECK (%s AND count=1 AND expires_at<=clock_timestamp()+interval ''5 minutes'')',r||'_insert',r,predicate);
    EXECUTE format('CREATE POLICY %I ON gx_quota_private.buckets FOR UPDATE TO %I USING (%s) WITH CHECK (%s)',r||'_update',r,predicate,predicate);
    EXECUTE format('CREATE POLICY %I ON gx_quota_private.buckets FOR DELETE TO %I USING (%s AND expires_at<=clock_timestamp())',r||'_delete',r,predicate);
  END LOOP;
END
$roles$;
CREATE INDEX gx_quota_cleanup_expiry ON gx_quota_private.buckets(expires_at,namespace);
GRANT USAGE ON SCHEMA gx_quota_private TO gx_quota_cleanup;
GRANT SELECT(namespace,expires_at), DELETE ON gx_quota_private.buckets TO gx_quota_cleanup;
CREATE POLICY gx_quota_cleanup_read ON gx_quota_private.buckets FOR SELECT TO gx_quota_cleanup
  USING (expires_at <= statement_timestamp());
CREATE POLICY gx_quota_cleanup_delete ON gx_quota_private.buckets FOR DELETE TO gx_quota_cleanup
  USING (expires_at <= statement_timestamp());
-- Same per-namespace lock as admission; skip busy namespaces rather than reset quotas.
-- Bounded batches allow periodic cleanup without changing live counters.
CREATE FUNCTION gx_quota_private.cleanup_expired_v1()
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER
SET search_path=pg_catalog
SET lock_timeout='1000ms'
AS $$
DECLARE n text; removed integer; total integer:=0;
BEGIN
  FOR n IN SELECT DISTINCT namespace FROM gx_quota_private.buckets
    WHERE expires_at<=statement_timestamp() ORDER BY namespace LIMIT 32 LOOP
    IF pg_try_advisory_xact_lock(41001,hashtext(n)) THEN
      DELETE FROM gx_quota_private.buckets
        WHERE namespace=n AND expires_at<=statement_timestamp();
      GET DIAGNOSTICS removed=ROW_COUNT;
      total:=total+removed;
    END IF;
  END LOOP;
  RETURN total;
END
$$;
REVOKE ALL ON FUNCTION gx_quota_private.cleanup_expired_v1() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION gx_quota_private.cleanup_expired_v1() TO gx_quota_cleanup;
COMMIT;
