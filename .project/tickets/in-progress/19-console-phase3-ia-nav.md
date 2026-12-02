# 19 — Console Phase 3 IA / primary navigation

**Status:** in-progress  
**Phase:** 3  
**Depends on:** Phase 2 complete (tickets 1–18)

## Goal

Restructure the console’s primary product surfaces toward a Vercel-like control plane: **Projects**, **Deployments**, **Vault**, **Storage** — before shipping a real Cloudflare deploy path.

Reference intent (not a pixel clone): org-scoped left nav with those four as first-class destinations; dense operational lists/grids in the main canvas.

## Scope

1. Document the console IA map: which activity-rail extensions exist, order, and roles
2. Place existing surfaces: Organizations / Members, Modules, Database (BYO), Preferences — keep glossary (Organization ≠ Workspace; Vault ≠ plaintext secrets in UI)
3. Align extension `order` / `activitySection` so Projects, Deployments, Vault, Storage read as the primary path
4. Stub or skeleton extensions for Deployments / Vault / Storage if missing so later UI tickets have homes
5. Update root README Phase line: Phase 2 done; Phase 3 = console IA/UI then real deploy

## Out of scope

- Pixel-perfect Vercel chrome / dark-only theme
- Real Cloudflare adapter / `thatlad build`
- Full observability / CDN / firewall nav from the reference screenshots
- ChatPanel / Impersonation

## Done when

- [x] Written IA map in ticket notes or a short `.project/` / README pointer (console primary surfaces)
- [x] Activity rail / extension set reflects Projects + Deployments + Vault + Storage as primary (stubs OK)
- [x] Glossary preserved; no “tenant” wording
- [x] Root README phases updated (Phase 2 done, Phase 3 started)

## Notes

IA map: [`.project/console-ia.md`](../../console-ia.md). Primary rail order: Projects → Deployments → Vault → Storage → Organizations → Modules → Database.

## Verify

- Console rail shows the four primary destinations; Orgs/Modules/DB/Preferences still reachable without confusing Plane A/B terms
