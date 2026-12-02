# 16 — Extension contribution cleanup (meta flags + api/handler)

**Status:** in-progress  
**Phase:** 2  
**Depends on:** [13](./13-extension-contribution-modules.md); prefer with or right after [14](./14-migrate-console-extensions-contribute-api.md)

## Goal

Remove half-working contribution surfaces: advisory `meta.contributions` booleans and the scanned-but-unwired `api/handler` stub. One clear rule for what an extension contributes.

## Scope

1. Either delete `contributions` from `meta.json` schema or make registration the only source of truth (no conflicting flags)
2. Decide for `api/handler.ts`: wire into gateway composition **or** remove scanner support and document that backend stays in `modules/*/server`
3. Update scaffold (`thatlad create`) and any docs/comments to match the chosen rule

## Out of scope

- Production vault / new platform modules
- Publishable extension packages

## Done when

- [ ] No unused or misleading contribution flags in meta
- [ ] No scanned `api/handler` path that does nothing — either wired or removed
- [ ] Scaffold matches the live contribution model

## Verify

- Grep/scanner: no dead contribution fields; create-extension output matches [13](./13-extension-contribution-modules.md) API
