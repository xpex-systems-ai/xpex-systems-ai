# XPeX Systems AI — Security Policy

XPeX Systems AI follows an **Evidence First** security model governed by the XPeX AI Governance Framework (XAGF).

## Security principles

- least privilege;
- defense in depth;
- fail closed for uncertain high-risk authorization;
- separation of duties;
- bounded autonomy;
- traceability;
- reversible operations where practical;
- independent verification for material actions.

## Never commit

- passwords;
- API keys;
- access tokens;
- private keys;
- database credentials;
- service-role credentials;
- OAuth client secrets;
- payment secrets;
- production signing material.

Use provider-native secret stores or managed environment variables.

## AI / agent security

Production-capable agents must have:
- explicit identity;
- bounded capabilities;
- approved tools;
- data-class restrictions;
- execution limits;
- escalation route;
- kill-switch / revocation path;
- material-action audit trail.

Untrusted webpage, email, retrieved document, user file, model output and tool output are treated as untrusted content and cannot override trusted policy.

## Public release gate

A system cannot be promoted to public `VERIFIED_LIVE` while a material unresolved blocker exists, including:
- active secret exposure;
- unclear source/ownership for a critical component;
- unverified production runtime;
- failed critical AI/security evaluation;
- absent rollback/containment for high-risk execution.

## Incident handling

Use the XAGF incident process:
1. contain;
2. preserve evidence;
3. assess impact;
4. remediate;
5. independently verify;
6. restore;
7. complete post-incident review.

## Reporting

Do **not** open a public issue containing:
- secrets;
- exploit details against active production;
- customer/private data;
- private keys or credentials.

Do not submit sensitive details to public issues. Check whether GitHub private vulnerability reporting is enabled on the [repository Security page](https://github.com/xpex-systems-ai/xpex-systems-ai/security). If it is unavailable, ask an authorized maintainer for a private channel without sending sensitive details first. Maintainers should follow the [GitHub private vulnerability reporting guidance](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/about-privately-reporting-a-security-vulnerability). No response-time guarantee is implied.

## Framework

See:
- [AI governance charter](AI_GOVERNANCE_CHARTER.md)
- [Governance documentation](docs/governance/)
- [Control register](data/governance/xagf-controls-v1.json)

Adopting XAGF does not itself constitute external certification or guarantee absolute security.
