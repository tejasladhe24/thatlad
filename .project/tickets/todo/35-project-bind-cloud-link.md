# 35 — Project create binds Cloud link

**Status:** todo  
**Phase:** 3  
**Depends on:** [34](./34-console-cloud-links.md); [20](../in-progress/20-console-projects-overview-ui.md) (Project create UX)

## Goal

On **Project create**, require selecting **one** existing Organization **Cloud link**. That link’s provider backs **all** modules for the Project (Vault, Storage, Database, Deployments, …) — **1:1**, no mix of AWS secrets + GCP storage. Early dogfood uses **Cloudflare** links.

## Scope

1. Extend Project create form (`@tanstack/react-form` + Zod): required Cloud link picker (Org’s links only)
2. Persist `cloudLinkId` (or equivalent) on the Project; enforce one link per Project
3. Reject create if Organization has no Cloud links (empty state → prompt to add a link via **34**)
4. Downstream modules read provider from the Project’s Cloud link — not a per-module backend picker
5. Keep Plane A glossary (Project ≠ Workspace; Cloud link ≠ Organization)

## Out of scope

- Changing Cloud link after create / stack migrate (deferred)
- Implementing Cloudflare vault backend ([26](../blocked/26-vault-cloudflare-secrets-backend.md))
- Cloud link CRUD UI (**34**)

## Done when

- [ ] Project create requires a Cloud link; API validates ownership in the Organization
- [ ] Project metadata exposes which Cloud link / provider is bound (no secrets)
- [ ] Live UI QA; product copy only

## Verify

- With a Cloudflare Cloud link on the Org: create Project selecting that link → Project shows the binding
- Create without a link fails validation; link from another Org is rejected
