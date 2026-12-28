-- G041: isolated lab migration ONLY. Do not execute against an existing production project.
-- Transactional, bounded fixed window. No IPs or secrets are persisted.
BEGIN;
CREATE SCHEMA gx_quota_private;
REVOKE ALL ON SCHEMA gx_quota_private FROM PUBLIC, anon, authenticated;
CREATE TABLE gx_quota_private.buckets (
  namespace text NOT NULL CHECK (namespace ~ '^(local|preview|production)-[a-z0-9-]{1,40}$'),
  member text NOT NULL CHECK (member ~ '^[0-9a-f]{64}$'),
  count integer NOT NULL CHECK (count BETWEEN 1 AND 15),
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (namespace, member)
);
CREATE INDEX gx_quota_expiration ON gx_quota_private.buckets (namespace, expires_at);
ALTER TABLE gx_quota_private.buckets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gx_quota_private.buckets FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA gx_quota_private TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON gx_quota_private.buckets TO service_role;
-- Explicitly bounded by fixed policy. One transaction lock serializes each namespace,
-- including cap checks and expiry. Return 0=denied, 1=allowed; failures raise errors.
CREATE FUNCTION public.gx_quota_admit_v1(p_namespace text, p_member text)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog
SET lock_timeout = '1000ms'
AS $$
DECLARE
  v_now timestamptz;
  v_count integer;
BEGIN
  IF p_namespace IS NULL OR p_namespace !~ '^(local|preview|production)-[a-z0-9-]{1,40}$'
      OR p_member IS NULL OR p_member !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'invalid quota identity' USING ERRCODE = '22023';
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(41001, pg_catalog.hashtext(p_namespace));
  v_now := pg_catalog.clock_timestamp();
  DELETE FROM gx_quota_private.buckets WHERE namespace=p_namespace AND expires_at<=v_now;
  SELECT count INTO v_count FROM gx_quota_private.buckets
    WHERE namespace=p_namespace AND member=p_member;
  IF FOUND THEN
    IF v_count>=15 THEN RETURN 0; END IF;
    UPDATE gx_quota_private.buckets SET count=count+1
      WHERE namespace=p_namespace AND member=p_member;
    RETURN 1;
  END IF;
  IF (SELECT count(*) FROM gx_quota_private.buckets WHERE namespace=p_namespace)>=4096 THEN
    RETURN 0;
  END IF;
  INSERT INTO gx_quota_private.buckets(namespace,member,count,expires_at)
    VALUES(p_namespace,p_member,1,v_now+interval '5 minutes');
  RETURN 1;
END;
$$;
REVOKE ALL ON FUNCTION public.gx_quota_admit_v1(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gx_quota_admit_v1(text,text) TO service_role;
COMMIT;
