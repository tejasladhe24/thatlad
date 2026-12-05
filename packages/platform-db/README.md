# `@thatlad/platform-db`

Drizzle schema and migrations for the platform auth databases:

| Database           | Env var                 | Contents                                                                                 |
| ------------------ | ----------------------- | ---------------------------------------------------------------------------------------- |
| `thatlad_console`  | `CONSOLE_DATABASE_URL`  | Plane A + control-plane (orgs, members, projects, modules, connection refs, deployments) |
| `thatlad_app_auth` | `APP_AUTH_DATABASE_URL` | Plane B domain (workspaces, memberships)                                                 |

`PLATFORM_DATABASE_URL` points at the Compose default DB `thatlad` (extensions only). **Do not** use it for migrate.

Plane A better-auth tables (`user`, `session`, `account`, `verification`) live in `src/schema/console-auth.ts` on `thatlad_console`. Gateway needs `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` (see root `.env.example`).

Runtime helpers: `createConsoleDb` / `createAppAuthDb`, plus `loadPlatformEnv` / `requireDatabaseUrl` for gateway composition.

`connection_refs.connection_ref` is an **opaque vault handle** — never a plaintext database URL. Locally, `@thatlad/module-vault` stores secrets AES-256-GCM-encrypted on disk (`VAULT_STUB_PATH`, default `.thatlad/vault-stub.json`; key from `VAULT_MASTER_KEY` or `BETTER_AUTH_SECRET`). See `modules/vault/server/README.md`.

## Local migrate

From the repo root:

```bash
cp .env.example .env.local   # once
pnpm stack:up                # Compose (Postgres/Redis/RustFS) + migrate
```

Or migrate only (stack already up):

```bash
pnpm stack:migrate
```

Verify tables:

```bash
docker exec -it thatlad-postgres psql -U thatlad -d thatlad_console -c '\dt'
docker exec -it thatlad-postgres psql -U thatlad -d thatlad_app_auth -c '\dt'
```

`pnpm stack:migrate` is idempotent — safe to re-run.

## Local console users (Plane A)

After migrate, seed demo ConsoleUsers:

```bash
pnpm stack:seed
```

| Email                | Password      |
| -------------------- | ------------- |
| `admin@example.com`  | `password123` |
| `member@example.com` | `password123` |

Idempotent — existing emails are skipped.

## Regenerate after schema edits

Requires `CONSOLE_DATABASE_URL` / `APP_AUTH_DATABASE_URL` (from `.env.local` or the environment). No hardcoded URL fallbacks.

Edit `src/schema/console.ts` and/or `src/schema/app-auth.ts`, then:

```bash
pnpm stack:generate
pnpm stack:migrate
```

Commit the new files under `drizzle/console/` and `drizzle/app-auth/`.

## Package scripts (this package)

Root uses `stack:*`, which call these package scripts:

| Script                 | Purpose                             |
| ---------------------- | ----------------------------------- |
| `db:generate:console`  | Generate SQL for `thatlad_console`  |
| `db:generate:app-auth` | Generate SQL for `thatlad_app_auth` |
| `db:generate`          | Both generates                      |
| `db:migrate`           | Apply both migration folders        |
