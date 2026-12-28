BEGIN;
-- Dedicated preview project only. Empty allowlist; no account or authenticator
-- role membership is created by this migration.
CREATE TABLE gx_quota_private.preview_identity (
  slot boolean PRIMARY KEY DEFAULT true CHECK(slot),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  expires_at timestamptz NOT NULL
);
ALTER TABLE gx_quota_private.preview_identity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON gx_quota_private.preview_identity FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA gx_quota_private TO supabase_auth_admin;
GRANT SELECT(user_id,enabled,expires_at) ON gx_quota_private.preview_identity TO supabase_auth_admin,gx_quota_preview;
CREATE POLICY gx_auth_hook_read ON gx_quota_private.preview_identity
  FOR SELECT TO supabase_auth_admin USING (true);
CREATE POLICY gx_preview_own_identity ON gx_quota_private.preview_identity
  FOR SELECT TO gx_quota_preview USING (
    user_id::text = nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub'
    AND enabled AND expires_at > statement_timestamp()
  );
-- Hook invoker. No security-definer function or user-editable metadata lookup.
CREATE FUNCTION public.gx_quota_access_token_hook(event jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER
SET search_path=pg_catalog
AS $$
DECLARE claims jsonb; uid text; role_name text; method text; iat bigint; exp bigint; max_exp bigint;
BEGIN
  claims:=event->'claims';
  IF jsonb_typeof(claims) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'invalid token claims' USING ERRCODE='22023';
  END IF;
  uid:=event->>'user_id';
  method:=event->>'authentication_method';
  role_name:=claims->>'role';
  -- Never carry a stale custom quota role to a new token.
  IF role_name IN ('gx_quota_preview','gx_quota_production','gx_quota_local','gx_quota_cleanup') THEN
    claims:=jsonb_set(claims,'{role}','"authenticated"'::jsonb,false);
  END IF;
  IF uid IS NOT NULL AND uid=claims->>'sub'
    AND role_name IN ('authenticated','gx_quota_preview')
    AND claims->>'aud'='authenticated'
    AND claims->'is_anonymous'='false'::jsonb
    AND method IN ('password','token_refresh')
    AND claims->>'iat' ~ '^[0-9]{1,11}$'
    AND claims->>'exp' ~ '^[0-9]{1,11}$'
  THEN
    iat:=(claims->>'iat')::bigint;
    exp:=(claims->>'exp')::bigint;
    SELECT floor(extract(epoch FROM expires_at))::bigint INTO max_exp
       FROM gx_quota_private.preview_identity
       WHERE user_id::text=uid AND enabled AND expires_at>statement_timestamp();
    IF FOUND AND iat<=extract(epoch FROM statement_timestamp())+30
       AND exp>extract(epoch FROM statement_timestamp()) THEN
      exp:=least(exp,iat+600,max_exp);
      IF exp>extract(epoch FROM statement_timestamp()) AND exp>iat THEN
        claims:=jsonb_set(claims,'{role}','"gx_quota_preview"'::jsonb,false);
        claims:=jsonb_set(claims,'{exp}',to_jsonb(exp),false);
      END IF;
    END IF;
  END IF;
  RETURN jsonb_set(event,'{claims}',claims,false);
END;
$$;
REVOKE ALL ON FUNCTION public.gx_quota_access_token_hook(jsonb) FROM PUBLIC, anon, authenticated,service_role,gx_quota_preview,gx_quota_production,gx_quota_local,gx_quota_cleanup;
GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
GRANT EXECUTE ON FUNCTION public.gx_quota_access_token_hook(jsonb) TO supabase_auth_admin;
-- Every preview operation additionally checks the allowlisted signed subject.
-- Deactivation blocks even an already-issued token, not just the next refresh.
ALTER POLICY gx_quota_preview_read ON gx_quota_private.buckets
  USING(namespace LIKE 'preview-%' AND EXISTS(SELECT 1 FROM gx_quota_private.preview_identity WHERE enabled AND expires_at>statement_timestamp()));
ALTER POLICY gx_quota_preview_insert ON gx_quota_private.buckets
  WITH CHECK(namespace LIKE 'preview-%' AND count=1 AND expires_at<=clock_timestamp()+interval '5 minutes' AND EXISTS(SELECT 1 FROM gx_quota_private.preview_identity WHERE enabled AND expires_at>statement_timestamp()));
ALTER POLICY gx_quota_preview_update ON gx_quota_private.buckets
  USING(namespace LIKE 'preview-%' AND EXISTS(SELECT 1 FROM gx_quota_private.preview_identity WHERE enabled AND expires_at>statement_timestamp()))
  WITH CHECK(namespace LIKE 'preview-%' AND EXISTS(SELECT 1 FROM gx_quota_private.preview_identity WHERE enabled AND expires_at>statement_timestamp()));
ALTER POLICY gx_quota_preview_delete ON gx_quota_private.buckets
  USING(namespace LIKE 'preview-%' AND expires_at<=clock_timestamp() AND EXISTS(SELECT 1 FROM gx_quota_private.preview_identity WHERE enabled AND expires_at>statement_timestamp()));
COMMIT;
