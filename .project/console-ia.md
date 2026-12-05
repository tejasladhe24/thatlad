# Console information architecture

Phase 3 control-plane surfaces for `apps/console`. Product intent: Vercel-like org-scoped destinations — **Projects**, **Deployments**, **Vault**, **Storage** — before real Cloudflare / `thatlad build`.

See tickets [19](./tickets/in-progress/19-console-phase3-ia-nav.md)–[23](./tickets/todo/23-console-storage-ui.md) and [AGENTS.md](../AGENTS.md) glossary.

## Activity rail rules

- Extensions appear on the rail only when they contribute a `page` view.
- `activitySection: "primary"` → upper rail (after built-in **Home**).
- `activitySection: "secondary"` → lower rail (after built-in **Extensions** + **Settings**).
- Sort: `order` ascending, then `id`.

## Extension map

| Extension id    | Label         | order | section   | Role                                                                                                |
| --------------- | ------------- | ----: | --------- | --------------------------------------------------------------------------------------------------- |
| `projects`      | Projects      |    10 | primary   | Org-scoped Project directory (UI in ticket 20)                                                      |
| `deployments`   | Deployments   |    20 | primary   | Deploy list surface (UI in ticket 21; stub until then)                                              |
| `environments`  | Environments  |    25 | primary   | Named envs ↔ exact git branch (source of truth for Vault / Deployments)                             |
| `vault`         | Vault         |    30 | primary   | Secrets/config handles — never plaintext after save (UI in ticket 22; stub until then)              |
| `storage`       | Storage       |    40 | primary   | Storage directory (UI in ticket 23; stub until then)                                                |
| `modules`       | Modules       |    60 | primary   | Enable platform modules on a Project                                                                |
| `database`      | Database      |    70 | primary   | BYO business-database connection registration                                                       |
| `organizations` | Organizations |    80 | secondary | Team admin for **active** Organization (Members + Permission groups); create/select is session gate |
| `preferences`   | Preferences   |    90 | secondary | Settings contribution only (no rail `page`)                                                         |

Built-ins (not extensions): **Home** (top primary); **Extensions** + **Settings** (secondary).

## Placement notes

- **Active Organization** is chosen in the session gate (create/select) and switched from the top-bar combobox; console surfaces use that `organizationId` only.
- **Members** and **Permission groups** live in the Organizations extension (secondary rail) for the active org (create/list orgs is not the extension home).
- **Vault** vs **Database:** Vault holds opaque secret handles; Database is BYO connection registration UI that may _reference_ vault refs — not a synonym for Vault.
- **Preferences** stays under Settings; it does not compete with the primary product path.
- Deployments / Vault / Storage stubs are rail homes only until tickets 21–23 ship full UIs. Do not imply live cloud deploys, resolved secrets, or durable object storage.

## Glossary (Plane A)

- **Organization** / **Member** (noun) / **OrgRole** (`member`|`admin`) / **Super admin** (platform on ConsoleUser) / **Project** / **ConsoleUser** / **Permission group** — console only. See [AGENTS.md](../AGENTS.md).
- Never call an Organization a “workspace,” a User a “Member,” or use “tenant” as a product keyword.
- Plane B (**Workspace** / **User** / **WorkspaceRole**) belongs inside Project apps, not these rail labels.
