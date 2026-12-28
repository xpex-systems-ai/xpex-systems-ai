# GENESIS 043 — scoped PostgreSQL quota and retention
G041/G042 proved the atomic quota; G043 adds strict database roles and retention.
Apply the G041 and G043 SQL files only in a new, specifically authorized preview;
never reapply them blindly. Their scoped migrations were installed in the
dedicated hosted preview at G047. No production database was changed.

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
host verifies the signature, expiry, issuer and role mapping. No private signing key or custom JWT synthesis is required. G049 installed the
provider-issued preview Auth hook, verified signed role/subject, expiry and
revocation, and rejected ordinary users. Production token issuance is not
homologated. Never grant quota roles through user-editable metadata.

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
G048 verified a temporary hosted pg_cron job that switched to the restricted
cleanup role inside a transaction, without creating a new LOGIN. It preserved
active rows and was unscheduled after the test. The admin SET grant was
revoked. No standing cleanup job or production scheduler is authorized by this
document. Before production, validate a separately authorized least-privilege
schedule, retention lag, failures and alerting. Do not create a broad cron login.

15 requests per identity/5 min, 4096 live identities per scope, no raw IP, no
managed mode fallback. 1500ms HTTP timeout unchanged. G049 and G053 verified
hosted preview Auth/PostgREST. Independent review, eligible operational hosting,
production identity, retention scheduling and Enterprise continuity remain gates.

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
credential or cross-instance hosted Auth capacity is claimed. Hosted
latency evidence is bounded to the trials below and does not certify production.

## G051–G054 — regional evidence and release gates

Status: GO_LAB / NO_GO_RELEASE. Keep main, the existing production deployment
and the original PR #77 unchanged until approved. Original baseline main:
58bb12ff918bae01f56123370502648b664c4f64. PR #77 head:
2f6863805ad1d3797e9da08b690cf1e24a612a64. Laboratory G052 code:
4470406251e4c8b06a028c9d5252a88ff54088fa.

- G051 (hosted preview from remote lab): cold Auth exceeded the 1500ms budget;
  static-token reference admitted 12/16 requests; four timed out. Fail closed.
- G052: 40 sequential administrative SQL calls inside a rolled-back transaction
  (not a client/Auth benchmark), 15 admitted/25 denied, median 0.0495ms.
  Anonymous transport: 14/16 remote-lab responses above 1500ms versus 0/16
  standard GitHub runner responses; the runner's physical region was not proved.
  Both [native PostgreSQL](https://github.com/xpex-systems-ai/xpex-systems-ai/actions/runs/52227608771)
  and [transport diagnostic](https://github.com/xpex-systems-ai/xpex-systems-ai/actions/runs/52227609035)
  succeeded. Anonymous HTTP401 is not an authenticated success.
- G053: temporary Supabase Edge Function in the same verified us-east-1 region
  as the preview database; exact rate limiter and session modules, 1500ms
  deadline, synthetic member. Single cold auth+RPC operation 393ms; 15 warm
  operations median 43ms/max 107ms; 15 allowed/1 denied, none unavailable.
  Real SQL corroborated one bucket of count 15. Caller Auth over the remote
  transport separately took 2020ms. The function was deleted, disposable user
  deleted and preview authenticator membership revoked. One expired synthetic
  row remained pending the provider's deletion approval at the evidence cutoff.
  Runtime proof is for one bounded regional invocation, not Vercel or production.

### Independent reviewer acceptance checklist

1. Reconcile exact Git tree and source hashes with the signed-off evidence;
   reproduce the unit and integration suites without using production data.
2. Review security invoker/RLS, restricted roles, token issuance, immediate
   revocation, expiry, credential rotation and denied/uncertain-response behavior.
3. Verify operational retention scheduling and alerting without a broad LOGIN;
   confirm no fixture identity or function remains after the laboratory test.
4. Confirm hosting plan eligibility for commercial use, dedicated production
   infrastructure, scoped production identity, secrets only in server storage,
   and a real authenticated test from the intended deployment region.
5. Obtain independent human approval, verified release provenance, rollback and
   incident runbook. No self-approval, no merge/deploy until authorized. No
   automatic transfer to the Enterprise trial or reuse of another product's DB.
6. Keep the temporary G052 probe workflow confined to its laboratory branch; it
   is diagnostic evidence, not a production dependency. Keep deployment guards.
