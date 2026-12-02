# 12 — Console BYO-database UX

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [11](./11-vault-stub-connection-secrets.md)

## Goal

Project-scoped BYO database register/list UI in the console (opaque vault refs; never show or persist plaintext URLs in the UI layer beyond the submit form).

## Scope

1. Console extension surface under a Project for connection register + list
2. Forms via `@tanstack/react-form` + Zod
3. Call `@thatlad/database` / PlatformClient; display opaque refs / labels only after save

## Out of scope

- Query runner / schema browser
- Deployments CF adapter
- Managed Neon provisioning UI

## Done when

- [ ] From a Project, user can register and list BYO DB connections
- [ ] Post-save UI does not echo plaintext connection strings
- [ ] Glossary: Project-scoped; no “tenant” wording

## Verify

- Register connection in console; list shows label/ref; platform DB has no URL column populated with secret
