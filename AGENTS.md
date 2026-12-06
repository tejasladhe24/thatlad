# thatlad — agent coding standards

Follow these rules for every change in this repository.

## Required skills

- [`.agents/skills/thatlad-git-workflow/SKILL.md`](.agents/skills/thatlad-git-workflow/SKILL.md) — commits / PRs; **`bun run format` then `bun run ci` before every PR** (to `dev` or `main`); branch names `feat|fix|chore/<n>-slug`; default squash one-ticket PRs → `dev`; stack + rebase-merge when batching; squash `DEPLOYMENT dev->main: …` → `main`
- [`.agents/skills/thatlad-docs/SKILL.md`](.agents/skills/thatlad-docs/SKILL.md) — **prepare and review** in-app `docs/` for every ticket that changes product/framework behavior (same PR as the code)

## Product glossary (do not mix)

### Plane A — Console

- **Organization** — ClientA / ClientB on the thatlad console
- **Member** — noun: a ConsoleUser linked to an Organization; may belong to multiple Organizations and switch among them
- **OrgRole** — per-membership role: `member` | `admin`
  - **member** — move across Organizations they belong to; access/create Project-level resources as permitted by an admin
  - **admin** — everything a member can do, plus invite/kick anyone in that Organization and impersonate anyone in that Organization
- **Super admin** — platform privilege on **ConsoleUser** (not an OrgRole): everything an admin can do across **all** thatlad Organizations (move freely, invite/kick, impersonate)
- **Project** — deployable app owned by an Organization
- **Cloud link** — Organization-owned connection to a customer cloud account (AWS / GCP / Cloudflare); a Project binds **1:1** to one Cloud link for all modules. Not a synonym for Organization, Workspace, or “tenant.”
- **ConsoleUser** — identity signing into the console
- **Permission group** — named Organization-scoped set of catalog permissions (`resource.action`); a Member may belong to many groups; effective access is OrgRole defaults ∪ union of assigned groups. Not a synonym for OrgRole, WorkspaceRole, or Cloud link.

Never call an Organization a “workspace.”

### Plane B — Application

- **Workspace** — customer boundary inside a Project (e.g. Acme inside ClientA’s HRMS)
- **User** — end-user of the Project app
- **WorkspaceRole** — app RBAC inside a Workspace
- **ProjectAuth** — auth config for one Project

Never call a Workspace an “Organization”/“org” or product keyword “tenant.”  
Never call a User a “Member” (Member = console only).

## SOLID (strict)

- **S** — one reason to change per class/module
- **O** — extend via new implementations of interfaces / Protocols / traits
- **L** — subtypes honor contracts
- **I** — many small interfaces over fat ones
- **D** — depend on abstractions; wire concretes only in a composition root

## Layer hierarchy

Request flow is one direction. No upward imports.

| Layer          | Responsibility                                                  |
| -------------- | --------------------------------------------------------------- |
| **Controller** | HTTP/RPC/CLI adapters — parse input, map errors, call Manager   |
| **Manager**    | Use-case orchestration / transactions / multi-Service workflows |
| **Service**    | Domain rules and business logic                                 |
| **DAO**        | Persistence and external IO implementing repository ports       |

- Prefer classes (TS/Python) or structs + impl (Rust) with **constructor injection**.
- Define interfaces (TS), `Protocol`/`ABC` (Python), `trait` (Rust) at the **consuming** inner layer.
- One **composition root** per binary (`composition.ts` / `main` / `build_app`).
- No service locators; no hidden DB/client singletons inside Services.
- Shared helpers live in `utils/` and `constants/` — do not copy-paste.

## File limits

- **Hard cap: 500 lines per file.** Split by layer or feature before crossing it.
- Controllers stay thin. Managers must not become god-objects.

## Languages

- **TypeScript** — primary for apps, console, framework, packages
- **Python** / **Rust** — allowed for modules; same Controller → Manager → Service → DAO layout

### TypeScript

- Strict types; ports as `interface`; Zod at boundaries
- Manual constructor DI; no mandatory DI container
- **Forms:** `@tanstack/react-form` + Zod validators — do not drive submitted fields with `useState` + click/`onChange` handlers (see `.cursor/rules/tanstack-react-form.mdc`)
- **Console UI copy:** user-facing product language only — no stubs, ticket numbers, opaque-ref lectures, or architecture narration in the UI (see `.cursor/rules/console-ui-copy.mdc` and `.agents/skills/thatlad-ui-copy/SKILL.md`)
- Extend configs from `@tooling/typescript-config` (`library`, `module-server`, `node-app`, `react-app`, `react-library`)
- Apps (`apps/*`, `projects/*`) use `@/` via their own `tsconfig` `paths`
- Library packages / modules / framework that export TypeScript **source** use relative imports **without** `.ts` / `.tsx` / `.js` extensions (bundler `moduleResolution`; Vite/tsx resolve extensionless paths)
- Do not put `.js`, `.ts`, or `.tsx` suffixes on TypeScript import/export paths

### Python

- `typing.Protocol` for ports; constructor injection
- Domain free of ORM imports

### Rust

- Ports as traits; domain free of sqlx/axum/reqwest
- Wire in `main` / `build_app`

## Auth model

- Clerk-like: platform hosts auth DBs (`consoleAuth` + `appAuth` via better-auth)
- Project BYO DB is **business data only** (`user_id` / `workspace_id` FKs)
- One auth module serves both planes — not two auth deployments

## Deploy

- OCI image + adapters: Cloudflare first → AWS ECS → GCP Cloud Run
- Kubernetes is optional later, not the core abstraction

## Work tracking

- Tickets live in [`.project/tickets/`](./.project/tickets/README.md) only (`todo/` / `in-progress/` / `blocked/` / `canceled/` / `done/`) — never Linear for this repo (see `.cursor/rules/project-tickets.mdc`)
- **Docs gate:** every ticket prepares/reviews the affected app `docs/` (console: `apps/console/docs/`) before finish — see [thatlad-docs](.agents/skills/thatlad-docs/SKILL.md)
- Integration lands on **`dev`** via pull requests; promote **`dev` → `main`** only with a deployment PR ([git workflow](.agents/skills/thatlad-git-workflow/SKILL.md))

## Anti-patterns

- Business logic in Controllers
- `new ConcreteDao()` inside Service/Manager
- Files over 500 lines
- Rewriting the same helper instead of `utils/` / `constants/`
- Using “tenant” as a product keyword for Plane B
- Form fields via `useState` + manual submit handlers instead of `@tanstack/react-form` + Zod
- Creating or updating Linear issues for thatlad work
- Finishing a ticket that changed behavior/APIs/glossary without updating or explicitly skipping in-app docs
