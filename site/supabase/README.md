# GENESIS 043 — scoped PostgreSQL quota and retention
G041/G042 proved the atomic quota; G043 adds strict database roles and retention.
Apply the G041 and G043 SQL files only in a new, specifically authorized preview;
they are candidate SQL, not applied to any hosted database.

Redis REST remains the default. Select the Supabase backend explicitly with:
- GX_RATE_LIMIT_BACKEND=supabase
- GX_RATE_LIMIT_SUPABASE_URL: HTTPS origin of an isolated Supabase project.
- GX_RATE_LIMIT_SUPABASE_PUBLISHABLE_KEY: project publishable key (not an admin key).
- GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN: short-lived provider-signed server token.
- GX_RATE_LIMIT_NAMESPACE: operator-controlled slug, 1–40 lowercase letters/digits/hyphens.
- GX_RATE_LIMIT_HMAC_KEY: random 32-byte hex key, server-side secret storage only.
Never mix Redis and Supabase settings. The previous broad service key now rejects.
The token must name gx_quota_preview, gx_quota_production or gx_quota_local,
matching the environment; token decoding is only a config check. The trusted
host verifies the signature, expiry, issuer and role mapping. No signing key,
JWT synthesis or token generation mechanism has been deployed. Before live
deployment, verify authorized provider token issuance, secure refresh/rotation,
audience, correct role assignment and rejection of ordinary users. Never grant
quota roles through user-editable metadata. No host auth hook is assumed active.

The table stays in a non-exposed private schema; the public RPC uses SECURITY
INVOKER. Role grants and RLS limit each role to its own environment; update
privileges cover count only, delete only expired records. Service_role,
anon and authenticated cannot execute the quota RPC. The restricted runtime
can manipulate its own quota table via direct SQL if it has access to that
database role; it cannot access other environments or unrelated private data.
Maintain the private schema outside PostgREST's exposed schemas.

The cleanup role can read only expiry/namespace of expired rows and delete
expired rows; it cannot read pseudonyms, admit traffic or modify active quotas.
Cleanup takes the same scoped transaction lock as admission, skipping busy
scopes, with a bounded 32-scope sweep. PostgreSQL clock governs expiry.
For a hosted preview, schedule a 1-minute pg_cron job under a separately
authorized restricted login inheriting gx_quota_cleanup (never postgres or an
admin service key); validate actual scheduling role and logs, cleanup lag and
failure alerts. Hosted scheduling syntax/permissions depend on project
configuration; CI uses a 1-second accelerated schedule only. Hosted Cron
activation and identity provisioning are not authorized here.

15 requests per identity/5 min, 4096 live identities per scope, no raw IP, no
managed mode fallback. 1500ms HTTP timeout unchanged. Remaining: real
Supabase PostgREST signature/roles/latency and token renewal, eligible dedicated
preview, independent reviewer, operational hosting/Enterprise continuity.

## G049/G050 — signed subject and operational renewal
G049 migration adds the single-subject, administrator-controlled preview allowlist
and restricted invoker Auth hook; it has been verified in the dedicated hosted
preview. The migration does NOT create a user or grant a login role. Hosted
Auth hook configuration and role membership are separate procedures. At the
end of G049 the hook remained enabled, the disposable user and allowlist row
were removed, and the authenticator preview grant was revoked.

For an authorized **server-side** runtime, choose either the prior static
access token (laboratory/manual use) OR the new session configuration:
- GX_RATE_LIMIT_SUPABASE_AUTH_EMAIL, GX_RATE_LIMIT_SUPABASE_AUTH_PASSWORD:
  dedicated technical account credentials in a scoped server secret store.
- GX_RATE_LIMIT_SUPABASE_AUTH_SUB: exact administrator-allowlisted UUID.
- The existing project HTTPS origin, publishable key, namespace and HMAC key.
Do not set GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN together with credentials.
Never set GX_RATE_LIMIT_SUPABASE_SERVICE_KEY.
The server checks expected role, subject, issuer, audience, anonymous flag,
and maximum 600-second scoped lifetime. This is only a fail-closed shape
check, not signature verification: Supabase/PostgREST verifies each token.
Tokens live only in process memory; renew 60 seconds early, one auth exchange
per process/config, use the newest rotated refresh token. Rejected or uncertain
rotation clears session and backs off 5 seconds; no transparent retry within
the same request. Each independent process must authenticate separately.
Cold login + refresh + RPC + reading the response share one 1500ms deadline.
If the store or the issuer is unavailable, GX returns 503. An uncertain
admission may have consumed a request, never auto-retry. No persistent
credential, actual hosted runtime latency, or cross-instance Auth capacity
is claimed by this implementation; those require a controlled deployment gate.
