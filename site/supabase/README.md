# GENESIS 041 — PostgreSQL/Supabase quota pilot
Origin: PR77 G037, commit 2f6863805ad1d3797e9da08b690cf1e24a612a64.
No production settings or hosted database have changed.

The existing Redis REST backend remains the default. The new server-only
adapter is selected explicitly with GX_RATE_LIMIT_BACKEND=supabase:
- GX_RATE_LIMIT_SUPABASE_URL: HTTPS origin of a dedicated authorized Supabase project.
- GX_RATE_LIMIT_SUPABASE_SERVICE_KEY: server-only secret key or legacy service-role JWT.
- GX_RATE_LIMIT_NAMESPACE: operator-controlled slug, 1–40 lowercase letters/digits/hyphens.
- GX_RATE_LIMIT_HMAC_KEY: random 32-byte hex key, kept in server-side secret store.
- Never configure Redis and Supabase variables together; mixed configuration fails closed.

Do not use a service-role key in a browser, source file, CI log, or project containing
unrelated data. The database migration is a proposed fresh-project schema; use an
isolated disposable lab first. Before hosted deployment verify API exposed schemas,
roles, grants and RLS on the actual project. No SECURITY DEFINER function is used.
The invoker RPC is restricted to service_role, and the table is in a private schema.
A dedicated server identity with minimal permissions should be evaluated prior to
production; the project-wide service-role credential is not a least privilege role.

Each scope (preview/production/local plus namespace) admits 15 requests per
pseudonymous identity in 5 minutes, with a hard cap of 4096 live identities per
scope. A transaction-scoped advisory lock serializes admission, expiry and capacity
checks; the database clock is authoritative. Expired rows are removed on admission
in the same scope. **Idle expiration cleanup is not automated:** a production
retention policy requires a verified safe scheduled cleanup and deletion testing.
No raw IP is stored. No fallback to a per-process counter in managed mode.
Transport and database errors fail closed; 1500ms timeout is unchanged.
No live PostgREST, concurrency across separate DB sessions, or live latency claim
is made from embedded PostgreSQL. Next: genuine disposable PostgreSQL CI with
separate connections, bounded timeout and outage, then a dedicated authorized
Supabase preview if available. Independent review and production gates remain.
