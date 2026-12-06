# thatlad

Unified development and deployment framework + console for building modern web apps — auth, RBAC, BYO database, storage, AI, observability, and Cloudflare-first deploys.

## Structure

| Path                | Role                                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| `apps/console`      | Vercel-like console (Projects, Deployments, Vault, Storage + Orgs/modules)   |
| `apps/console/docs` | Console docs host + page extensions (framework + console docs at `/docs`)    |
| `apps/portfolio`    | Personal portfolio site                                                      |
| `apps/blog`         | Blog / SEO                                                                   |
| `framework`         | `@thatlad/framework` + `thatlad` CLI (apps host docs via `docs/` extensions) |
| `modules/*/server`  | Platform modules (Controller → Manager → Service → DAO)                      |
| `packages/*`        | Typed clients (`@thatlad/auth`, …) and shared libs                           |
| `projects/*`        | Apps built on the stack (dogfood: `model-router`)                            |

## Glossary

**Console (Plane A):** Organization → Member / OrgRole (`member`|`admin`) / Super admin → Project / ConsoleUser

**App (Plane B):** Project → Workspace → User / WorkspaceRole

Never mix these words. See [AGENTS.md](./AGENTS.md).

## Auth model

Clerk-like: platform hosts auth DBs (`consoleAuth` + `appAuth`). Project BYO Postgres is for business data only.

## Deploy

OCI image + adapters: **Cloudflare → AWS ECS → GCP Cloud Run** (Kubernetes optional later).

## Phases

**Phase 0 (done):** workspace packages, `AGENTS.md` / Cursor rules, `@thatlad/config` + client stubs, `@thatlad/platform-db` schema sketch, layered auth/database/deployments skeletons, Docker Compose Postgres, CLI foundation.

**Phase 1 (done):** `@thatlad/framework` shell + extensions, console POC on the framework (Org/Project UI + memory gateway), TanStack Router URL sync, AgencyOS-inspired chrome.

**Phase 2 (done):** platform Postgres persistence, console session (better-auth Plane A), Members + Workspace APIs/UI, BYO database + vault stub, contribution-module extension model.

**Phase 3 (current):** console IA/UI for Projects, Deployments, Vault, Storage (Vercel-like control-plane surfaces) **before** real Cloudflare adapter / `thatlad build`. IA map: [`.project/console-ia.md`](./.project/console-ia.md). Tracked in [`.project/tickets/`](./.project/tickets/README.md) — not Linear. Integration lands on **`dev`** via PRs ([git workflow](./.agents/skills/thatlad-git-workflow/SKILL.md)).

## Quick start

Requires **Node 24.14.1** (see [`.nvmrc`](./.nvmrc)) and **pnpm 12** (`packageManager` in root `package.json`).

```bash
nvm use
corepack enable
pnpm install
cp .env.example .env.local   # once
pnpm stack:up                # Postgres + Redis + RustFS, then migrate
pnpm thatlad help
pnpm typecheck
```

`pnpm stack:up` starts Compose services (waits for healthchecks) and applies platform migrations to `thatlad_console` / `thatlad_app_auth` (see [`packages/platform-db/README.md`](./packages/platform-db/README.md)). Needs `.env.local` with `CONSOLE_DATABASE_URL` and `APP_AUTH_DATABASE_URL`.

### Local stack

| Service   | Port(s)    | Notes                                             |
| --------- | ---------- | ------------------------------------------------- |
| Postgres  | `5432`     | pgvector; DBs created by `infra/postgres`         |
| Redis     | `6379`     | cache / queues                                    |
| RustFS    | `9000` API | S3-compatible (`rustfs/rustfs`); bucket `thatlad` |
| RustFS UI | `9001`     | console; access/secret `thatlad` / `thatladdev`   |

```bash
pnpm stack:down      # stop containers
pnpm stack:migrate   # re-run migrations only
pnpm stack:generate  # drizzle generate after schema edits
pnpm stack:seed      # demo console users
```

## Coding standards

Agents must follow [AGENTS.md](./AGENTS.md): SOLID, constructor DI, Controller → Manager → Service → DAO, max 500 lines/file, shared utils/constants.
