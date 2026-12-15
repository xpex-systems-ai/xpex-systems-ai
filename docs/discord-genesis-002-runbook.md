# Genesis 002 — XPeX Agent Buyers Hub

Status: offline preview only; no Discord provisioning or production changes. Depends on PR #65 and its remaining acceptance gates.

## Scope
The planner at `site/scripts/plan-discord-buyer-hub.mjs` proposes four categories and twelve public-facing text channels, without making API requests. Run its synthetic self-test with `node site/scripts/plan-discord-buyer-hub.mjs`. A live inventory must be obtained separately by an authorized read-only process; the caller's complete flag is not authentication. A plan is not an authorization to apply changes.

## Buyer journey
Welcome/rules → free syntax lab → voluntary Agent Passport/pilot → qualification by operator → canonical Buyer Hub → homologated API → Cash Engine reconciliation.
Do not ask for confidential samples, API keys, wallet secrets, or personal details in channels. Discord users may opt in to a canonical registration process; no member enumeration, scraping or unsolicited DMs. No new buyer database is created. Private operations channels and role mutations are deliberately excluded until effective permission review.

## Commercial boundaries
JSON Validate free syntax demo only in Discord; no paid API or schema claim. CSV Audit remains out of scope for paid promotion until its separate delivery gate passes. Promotional credits are proposed only, require budget, anti-abuse and explicit authorization. No new payments, credits, wallet writes, or automatic commercial outreach.

## Release gates
1. Confirm live custom JSON valid/invalid results privately, without logging the input.
2. Verify exact application, guild, complete channel inventory, bot permissions and protected GitHub environment in read-only mode. Never grant Administrator.
3. Compare offline plan with live inventory, review effective permission overrides and roles, and obtain explicit activation approval.
4. Apply only separately reviewed additive changes; preserve existing commands and channels, record created IDs, and define rollback without touching pre-existing objects.
5. Verify onboarding consent, canonical data ownership, retention/deletion and isolation before collecting data.
6. Independent review, test results, and operator acceptance before any release.

Metrics: opted-in buyers, qualified requests, demo success, integrations activated, reconciled paid executions, repeat buyers. Initial targets are not actual buyers or revenue.
