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
Do not log client addresses. Limits are per instance and reset on restart.

## Required before release

In a separately authorized managed preview, confirm runtime markers, origin
isolation and single-header replacement, including adapter rawHeaders
consistency. Confirm quota continuity for one peer, separation for distinct
peers, expiry, 503 handling and absence of raw identifiers in observability.
Keep gateway disabled. Record only aggregate outcomes and deployment ID.
Review NAT, proxy and multi-instance capacity with GX. Stop promotion if
identity provenance cannot be established. These checks are pending.
