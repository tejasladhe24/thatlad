# 34 — Console Cloud links (Organization)

**Status:** todo  
**Phase:** 3  
**Depends on:** [24](../in-progress/24-console-org-gate-and-team-admin.md) (active Organization); prefer after org gate is usable

## Goal

Add **Cloud link** as an Organization-scoped console concept: connect the customer’s cloud account so thatlad can orchestrate Vault / Storage / Database / Deployments inside **their** account (not thatlad-hosted compute). **First target provider: Cloudflare**; AWS and GCP flows are documented/structured for follow-on but CF is the dogfood path.

## Scope

1. Plane A glossary: **Cloud link** — owned by an **Organization**; never synonym for Organization, Workspace, or “tenant”
2. Console surface under the Organization: list / add / rotate / revoke Cloud links
3. On add: choose provider (**Cloudflare** first in UI; AWS/GCP allowed in model) + which **modules** this link may operate (Vault, Storage, Database, Deployments, …)
4. Show **provider-specific least-privilege setup instructions** (CF Account API token + account id first; AWS role ARN / GCP SA later)
5. Persist identifiers + secrets encrypted; **redact on read** (same spirit as vault `backendConfig` redaction)
6. One Cloud link = one provider account (no multi-cloud in a single link)
7. Gateway/module layering: Controller → Manager → Service → DAO; wire in composition root only

## Out of scope

- Binding a Cloud link to a Project on create ([35](./35-project-bind-cloud-link.md))
- Implementing vault/storage/backends that consume the link ([26](../blocked/26-vault-cloudflare-secrets-backend.md)–[28](../blocked/28-vault-gcp-secret-manager-backend.md))
- Verifying assume-role / live CF API beyond what’s needed to store the link
- Stack migrate across Cloud links
- HashiCorp / file vault as link targets

## Done when

- [ ] Org Members can add a Cloudflare Cloud link with module scopes + guided instructions
- [ ] Secrets never echoed on list/get; rotate/revoke works
- [ ] AWS/GCP are modeled or clearly stubbed without blocking CF dogfood
- [ ] Live UI QA in the PR; product copy only (no ticket/stub narration)

## Verify

- Create a Cloudflare Cloud link for an Organization; reopen — metadata visible, secret redacted
- Revoke/rotate updates stored credentials without leaking prior secret in responses
