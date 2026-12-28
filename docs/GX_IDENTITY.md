# GX POST identity boundary

Use direct mode when both VERCEL and VERCEL_ENV are unset, or when
VERCEL=1 and VERCEL_ENV=development. Only socket.remoteAddress identifies
the peer. A reverse proxy in this mode shares a quota across its users.
Never populate runtime variables from incoming headers.

Managed mode requires VERCEL=1 and VERCEL_ENV=preview or production.
The [Vercel request headers contract](https://vercel.com/docs/headers/request-headers)
describes x-vercel-forwarded-for as identical to x-forwarded-for and warns
that a proxy can overwrite the latter. Require one x-vercel-forwarded-for
value from Vercel ingress. No external forwarding chain is trusted.
The flags select a policy, not proof of provenance. Only enable managed
mode on infrastructure that overwrites client values and prevents direct
origin access. An upstream proxy may itself be the observed peer.

Missing or inconsistent identity returns 503 before quota or gateway use.
Partial or unsupported runtime markers also return 503. If both markers
disappear, direct mode may group users behind the same transport address.
The quota returns 429 after 15 attempts per five minutes or for new clients
at 4096 active entries. Equivalent mapped addresses share one HMAC key.
Do not log client addresses. In G028 the limits were per instance and reset on restart; G037 introduces the candidate shared quota described below.

## Required before release

In a separately authorized managed preview, confirm runtime markers, origin
isolation and single-header replacement, including adapter rawHeaders
consistency. Confirm quota continuity for one peer, separation for distinct
peers, expiry, 503 handling and absence of raw identifiers in observability.
Keep gateway disabled. Record only aggregate outcomes and deployment ID.
Review NAT, proxy and multi-instance capacity with GX. Stop promotion if
identity provenance cannot be established. These checks are pending.

## G037 — shared quota (candidate, not deployed)

The earlier process-local quota is restricted to direct development only.
Managed preview/production, NODE_ENV=production, explicit
GX_RATE_LIMIT_REQUIRED=true, or any shared configuration marker require a
shared datastore. Missing configuration, timeout, inconsistent state and
unexpected responses return 503 without calling the AI gateway.

Supply these through the approved server-side secret/config store only:
- GX_RATE_LIMIT_REST_URL: dedicated HTTPS Redis-compatible REST root URL;
- GX_RATE_LIMIT_REST_TOKEN: scoped credential (never browser-visible);
- GX_RATE_LIMIT_HMAC_KEY: independently generated 32-byte random key, hex;
- GX_RATE_LIMIT_NAMESPACE: same nonsecret namespace across instances of
  the same environment; distinct environment prefixes are automatic.

The atomic Lua operation uses datastore time and a hash plus sorted set in
one cluster slot. At most 15 attempts per identity per five-minute fixed
window, 4096 active entries, pseudonymous HMAC keys, expiry, no redirects
and no retries after ambiguous responses. Keep the backing store
dedicated, with no-eviction and monitored availability. Loss/eviction of
the complete datastore can reset quotas, so persistence, recovery and
configuration consistency require separate operational verification.
Changing the HMAC key resets identity continuity; rotate deliberately.

A disposable Valkey instance with a local TLS REST fixture verifies the
operation on an actual shared server without a cloud Redis account.
Run npm run test:gx-distributed in site with G037_VALKEY_SERVER and
G037_VALKEY_CLI pointing to local binaries. The fixture refuses outbound
gateway requests. The provider REST implementation, managed ingress and
hosting remain separate release gates. No cost or live service is authorized
by this document.
