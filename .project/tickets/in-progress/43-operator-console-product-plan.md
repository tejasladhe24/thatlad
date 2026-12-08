# 43 — Operator console product plan (agency solo-dev model)

**Status:** in-progress  
**Phase:** 5 (product model — follows Phase 3 open track + Phase 4 docs)  
**Depends on:** [38](../done/38-console-org-role-rbac.md) (OrgRole + Super admin); coordinates with [34](../todo/34-console-cloud-links.md)–[37](../todo/37-console-github-git-hosting.md), [39](../todo/39-console-impersonation.md)

## Goal

Capture the **solo developer / freelancer agency** product model for thatlad and break it into implementable work. The operator hosts the console as their company operating surface; client Organizations are tenants; Projects are independent repos on disk (not monorepo workspace packages); the CLI pairs to the hosted console; platform modules run with the console (BYO cloud proxy or thatlad-hosted).

This ticket is the **plan + umbrella**. Follow-on tickets may split workstreams; do not treat every checkbox as one PR.

## Audience (who we build for)

- **Operator** — solo developer / freelancer who hosts and runs the console (seeded / env-bootstrapped **Super admin**).
- **Client org admin / member** — people in an Organization the operator created; they use the console only after org + account exist for their company domain.
- **Plane B end users** — Users inside Project Workspaces; not console Members.

Never mix Plane A/B glossary ([AGENTS.md](../../AGENTS.md)).

## Product rules

### Organizations & signup

1. Operator creates an Organization per client; work in that org stays with that client.
2. Each Organization has a **unique email domain** on the org row.
3. Console signup rejects public email domains (Gmail, Outlook, …).
4. Signup looks up Organization by email domain:
   - No org → cancel with **Contact sales/business team**.
   - Org exists → create a **join request** (not silent membership).
5. Super admin or org **admin** accepts the join (email verification, etc.).
6. Org **members** cannot create Organizations.
7. Clients cannot self-serve a free console account without an org.

### Super admin bootstrap

8. Operator sets Super admin via `THATLAD_SUPERADMIN_USERNAME` + `THATLAD_SUPERADMIN_PASSWORD` on first login / bootstrap (replace fixed `admin@example.com` / `password123` seed as the production path).
9. Seed may remain for local dogfood only if clearly non-production.

### Monorepo vs Projects

10. `thatlad init` scaffolds the **platform** Turborepo only, e.g.:
    - `apps/console`, `apps/blog`, `apps/portfolio`
    - `packages/ui`
    - `tooling/typescript-config`
    - `modules/…` (platform backends)
11. **Remove** `"projects/*"` from [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml) (and root `package.json` workspaces). Client Project apps are **not** workspace members.
12. Projects may live **anywhere on disk**; CLI scaffolds a standalone thatlad app + `git init`.

### Modules

13. Platform modules are **backend-only**, hosted with the console gateway under `modules/<module>/` (flatten today’s `modules/*/server`; delete unused `modules/*/ui`).
14. Console `extensions/` are UI for platform capabilities only.
15. Project **domain** backends (e.g. CRM) live **inside the Project app** and deploy with that Project — never copy platform `modules/auth` etc. into the Project.

### Gateway hosting

16. Local: Vite UI + `GatewayServer` on `:8787` (`platformUrl` / `/api` proxy).
17. Hosted: console UI and gateway on the **same origin** (e.g. `https://www.abc.com` + `/api/…`). Production `platformUrl` is that origin.

### CLI pairing & Project lifecycle

18. Console defines `THATLAD_CLI_SECRET` (or equivalent).
19. `POST /api/v1/cli-handshake` exchanges the secret for a CLI credential; `thatlad pair --url <origin>` stores it (e.g. `~/.thatlad/`).
20. After pair: `thatlad status`, `thatlad project create|update|delete` target that console.
21. `thatlad project create` → DB Project row + scaffold anywhere + `git init` + real `thatlad.json` (`projectId`, `organizationId`, `platformUrl`).
22. Project stays **unlinked / stale** until the developer publishes the repo and binds it in console via git provider OAuth (extends [37](../todo/37-console-github-git-hosting.md)).
23. `thatlad status <project name>` returns **linked** once the git remote is bound on the console row.

### Cloud modes

24. **BYO cloud** — Organization Cloud link ([34](../todo/34-console-cloud-links.md)–[35](../todo/35-project-bind-cloud-link.md)); platform modules **proxy** to AWS / GCP / Cloudflare.
25. **thatlad-hosted** — no customer Cloud link; modules run as thatlad’s own microservices attached to the console.

## Implementation workstreams (split or sequence as needed)

| #   | Workstream                                                                | Notes                                 |
| --- | ------------------------------------------------------------------------- | ------------------------------------- |
| A   | Decouple `projects/*` from pnpm workspace + README                        | Quick chore; unblocks mental model    |
| B   | Flatten `modules/<name>/` (drop `server`/`ui` nesting)                    | Workspace + tsconfig + docs paths     |
| C   | Org domain column + signup/join-request APIs + UI                         | Auth / Members; product copy only     |
| D   | Super admin env bootstrap                                                 | Seed + first-login                    |
| E   | `thatlad init` platform scaffold                                          | No `projects/` workspace package      |
| F   | Same-origin gateway deploy story + docs                                   | Adapters later; document contract now |
| G   | CLI handshake + `pair` + credential store                                 | `/api/v1/cli-handshake`               |
| H   | CLI project CRUD + status + anywhere scaffold                             | Replaces placeholder `thatlad create` |
| I   | Git bind → linked status ([37](../todo/37-console-github-git-hosting.md)) | Status reads console git fields       |
| J   | thatlad-hosted vs BYO cloud mode on Project                               | Coordinates with **34**/**35**        |
| K   | Project-local domain module layout docs + scaffold hooks                  | CRM-style server in Project           |
| L   | Console docs pass                                                         | CLI, auth, modules, glossary, deploy  |

## Out of scope (this umbrella)

- Implementing every workstream in one PR
- Impersonation UI ([39](../todo/39-console-impersonation.md)) except as a dependency note
- Real Cloudflare deploy adapter / `thatlad build` production hardening
- Plane B end-user product UX beyond what console APIs need

## Done when

- [ ] This plan is indexed in [`.project/tickets/README.md`](../README.md)
- [ ] Follow-on tickets exist **or** this ticket’s workstreams are checked off as they ship (prefer child tickets for large streams)
- [ ] AGENTS.md / console docs stay glossary-correct when streams land
- [ ] No `"projects/*"` workspace coupling once workstream **A** ships

## Verify

- A reader can implement workstreams A→L without re-deriving the agency model from chat
- Child tickets (if any) link back to **43** and name their workstream letter
