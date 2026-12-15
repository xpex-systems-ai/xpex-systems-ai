# XPeX Agent Buyers Hub — Discord Genesis 001

## Role
Discord is an external buyer community and demo channel. GXE1/LibreChat remains the private command center; the existing Buyer Hub, API infrastructure and Cash Engine remain canonical. No duplicate payment system.

## Server blueprint (proposed; not provisioned)
- START HERE: welcome, rules, announcements.
- BUYER LAB: json-validate, integration-help, pilot-requests (voluntary, no secrets).
- MARKETPLACE: product-catalog, API documentation, partner-opportunities.
- PRIVATE OPERATIONS: review queue, evidence, security; operator-only, not accessible to public members.

Roles: operator, moderator, developer, buyer (opt-in, not a verified payer), verified buyer (only after reconciliation). Bot retains minimum privileges; do not grant administrator. No scraping, automated unsolicited DMs, or collection of member lists for prospecting.

## Acceptance evidence
- Guild 1582129403381547113; app 1582202229429895293; three initial commands registered and read back in run 49445458693.
- Candidate endpoint: https://xpex-systems-nw9yq4quy-xpex-neural.vercel.app/api/discord
- External acceptance run 49447038929: anonymous GET 200 with correct app ID, local syntax capability and payment disabled; unsigned POST 401. PR checks for f2379aff028f462582c52057351e5195dfe0200b: 8/8 success.
- Owner must save the candidate Interactions Endpoint URL in Discord Developer Portal, then protected registration may be triggered. Registration checks exact endpoint, app, guild and live capability; no global commands. Test /validate with valid and invalid non-sensitive examples in Discord. Existing synthetic commands remain until re-registration. Roll back endpoint to prior version if activation fails, before changing command schema.

## Commerce and onboarding
Phase 1: free syntax demo, synthetic scenarios, marketplace and pilot contact. Do not request credentials or confidential JSON. No payment or schema claims.
Phase 2: voluntary agent passport and explicit consent; canonical buyer ID, use case, preferred contact and consent status; retention/deletion policy, private storage and operator review. No automated outreach. Promotional credits require budget, rate limits, anti-abuse, expiry and human approval; no promised reward.
Phase 3: link to homologated API and external payment, subject to Discord terms; verify payment, execution, receipt and reconciliation in Cash Engine before counting revenue. No charge or live financial write in this pilot.

Metrics: opt-in buyers, qualified pilots, successful demo calls, activated integrations, reconciled paid executions and repeat buyers. Separate planned from measured. No production merge, paid infrastructure or broad permissions in Genesis 001.
