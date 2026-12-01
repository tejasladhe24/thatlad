# thatlad

Unified development and deployment framework + console for building modern web apps — auth, RBAC, BYO database, storage, AI, observability, and Cloudflare-first deploys.

## Structure

| Path               | Role                                                    |
| ------------------ | ------------------------------------------------------- |
| `apps/console`     | Vercel-like console (Organizations, Projects, modules)  |
| `apps/portfolio`   | Personal portfolio site                                 |
| `apps/blog`        | Blog / SEO                                              |
| `framework`        | `@thatlad/framework` + `thatlad` CLI                    |
| `modules/*/server` | Platform modules (Controller → Manager → Service → DAO) |
| `packages/*`       | Typed clients (`@thatlad/auth`, …) and shared libs      |
| `projects/*`       | Apps built on the stack (dogfood: `model-router`)       |

## Glossary

**Console (Plane A):** Organization → Member / OrgRole → Project / ConsoleUser

**App (Plane B):** Project → Workspace → User / WorkspaceRole

Never mix these words. See [AGENTS.md](./AGENTS.md).

## Auth model

Clerk-like: platform hosts auth DBs (`consoleAuth` + `appAuth`). Project BYO Postgres is for business data only.

## Deploy

OCI image + adapters: **Cloudflare → AWS ECS → GCP Cloud Run** (Kubernetes optional later).

## Phase 0 (current)

- Workspace packages + coding standards (`AGENTS.md`, `.cursor/rules`)
- `@thatlad/config`, auth/database/deployments clients
- `@thatlad/platform-db` Drizzle schema sketch
- `thatlad` CLI stubs (`create` / `dev` / `build` / `start`)
- Layered module skeletons for auth, database, deployments
- Local Postgres via Docker Compose

## Quick start

Requires **Node 24.14.1** (see [`.nvmrc`](./.nvmrc)) and **pnpm 12** (`packageManager` in root `package.json`).

```bash
nvm use
corepack enable
pnpm install
docker compose up -d
pnpm thatlad help
pnpm typecheck
```

Copy [`.env.example`](./.env.example) to `.env.local` when you start platform services.

## Coding standards

Agents must follow [AGENTS.md](./AGENTS.md): SOLID, constructor DI, Controller → Manager → Service → DAO, max 500 lines/file, shared utils/constants.
