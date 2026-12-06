---
name: thatlad-git-workflow
description: >-
  thatlad git commits, PRs, and branch policy. Use when committing, opening a
  pull request, naming branches, or choosing feat/fix/chore for ticket work.
  Covers ticket PRs into dev and deployment PRs into main.
---

# thatlad git workflow

## Branches

| Branch     | Role                                                                  |
| ---------- | --------------------------------------------------------------------- |
| **`dev`**  | Primary integration branch (default). Open ticket PRs **into `dev`**. |
| **`main`** | Production. Promote only via a **deployment PR** from `dev` → `main`. |

Never push commits straight to `dev` or `main`. Land changes only via pull requests.

### Branch naming (ticket work)

Match AgencyOS / existing thatlad practice:

| Kind                       | Pattern                                 | Example                                    |
| -------------------------- | --------------------------------------- | ------------------------------------------ |
| Single ticket              | `<type>/<ticket>-<short-slug>`          | `feat/3-auth-drizzle-daos`                 |
| Multi-ticket on one branch | `<type>/<ticket>-<ticket>-<short-slug>` | `feat/181-194-platform-client-project-env` |
| Stack (batch → `dev`)      | `stack/dev-tickets-<n>-<n>-…`           | `stack/dev-tickets-2-3-4`                  |
| Docs / tooling / tickets   | `chore/<ticket>-<short-slug>`           | `chore/1-project-tickets-docs-index`       |
| Bugfix                     | `fix/<ticket>-<short-slug>`             | `fix/8-right-sheet-triggers`               |

- `<type>` is `feat` | `fix` | `chore` (same picker as commit titles).
- `<ticket>` is the number from `.project/tickets/` (no leading zeros required in the branch name).
- Open the PR with **base `dev`**. Do not open ticket PRs against `main`.

## Before opening any PR (`dev` or `main`)

**Required** at the repo root, in order:

1. **Docs** — for customer-facing shippable features (extensions, modules, CLI, …), prepare/review app `docs/` in this PR ([thatlad-docs](../thatlad-docs/SKILL.md)). Skip for pure chores/CI/internal refactors.
2. **`bun run format`** — write Prettier fixes so `format:check` does not fail CI.
3. Commit any formatting changes (same branch; do not leave unstaged format drift).
4. **`bun run ci`** — wait for a clean exit.

- Do this for every PR — ticket PRs into `dev`, stack PRs into `dev`, and **DEPLOYMENT** PRs into `main`.
- If CI fails: fix, re-run **`bun run format`** then **`bun run ci`**, then open/update the PR. Do not open or push a “CI later” PR.
- Include format/ci (and docs when applicable) checked off when green in the PR **Test plan**.
- Local equivalent scripts also exist as `pnpm format` / `pnpm ci` / root `package.json`; agents should prefer **`bun run format`** and **`bun run ci`** so behavior matches [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml).

## Merge strategy

**Default (intended):** one ticket PR → `dev` via **squash and merge**.

| Target     | Default merge                                                                  | Why                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| **`dev`**  | **Squash and merge**, **one PR per ticket**                                    | Each ticket is one commit on `dev`, so ticket history stays separable and easy to bisect/revert per ticket.         |
| **`main`** | **Squash and merge** the whole deployment PR (even when shipping many tickets) | Production history stays one commit per promotion — roll back by reverting/resetting to the previous `main` commit. |

**GitHub UI:** keep **Squash and merge** and **Rebase and merge** enabled (same rulesets pattern as AgencyOS).

Agents: when merging via `gh pr merge`, use `--squash` by default. Use `--rebase` for a **stack PR** (below) or when the user explicitly asks. Squash commit message should match the PR title.

### Stack PR → `dev` (rebase and merge) — avoid CI cascade

When **many ticket PRs** are open against `dev` at once, merging them one-by-one forces every remaining PR to update onto latest `dev` and **re-run CI** (1st PR: 1 run, 2nd: 2 runs total after sync, … → O(n²) CI). Prefer a stack instead:

1. Create a stack branch from latest `dev` (e.g. `stack/dev-tickets-2-3-4`).
2. For each ready ticket: squash that ticket’s work into **one commit** on the stack (message = normal `feat|fix|chore(<n>): …` title). Order commits as they should land on `dev`.
3. Open **one PR**: stack branch → `dev`. Title/body list every ticket; include summary, combined test plan, and live UI QA for any customer-facing tickets.
4. **Rebase and merge** that PR so the N ticket commits land linearly on `dev` (still one commit per ticket — history stays separable). CI runs **once** on the stack PR.
5. **Close** the individual ticket PRs as redundant (comment that they landed via the stack PR + link).

Do **not** squash-merge the stack PR into `dev` — that would collapse all tickets into one commit and defeat per-ticket history on `dev`. Use rebase-and-merge (or an equivalent linear replay) only for this batch path.

Agents: build/merge a stack only when the user asks (or clearly wants to batch open PRs). Otherwise keep one squash PR per ticket.

## Automatic deploy (post-merge)

Today thatlad only runs **CI** on push/PR to `dev` and `main` ([`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml)). There is **no** Cloudflare (or other) deploy workflow yet — that lands with later Phase 3 tickets.

| After merge into | Current behavior | Later (Phase 3+)                |
| ---------------- | ---------------- | ------------------------------- |
| **`dev`**        | CI on push       | Staging deploy (adapter TBD)    |
| **`main`**       | CI on push       | Production deploy (adapter TBD) |

PRs never deploy. Do not invent deploy steps in PR bodies until a deploy workflow exists.

## Commit title

Format (choose one type; parentheses wrap the ticket number):

```text
feat|fix|chore(<ticket number>): <commit title>
```

Examples:

```text
chore(1): project tickets and docs index
feat(2): platform postgres migrate
fix(8): open right sheet from command palette
```

### Type picker

| Type    | When                                                                  |
| ------- | --------------------------------------------------------------------- |
| `feat`  | New capability or scaffold that advances the platform                 |
| `fix`   | Bug fix                                                               |
| `chore` | Cleanup, reset, tooling, docs/skills hygiene without product behavior |

Use the **ticket number** from `.project/tickets/` (e.g. `1`, `2`). Normal path: **one ticket per PR into `dev`** (squash → one commit per ticket). Batch path: **stack PR** with one commit per ticket, then **rebase and merge** (see Merge strategy).

---

## Pull requests → `dev` (ticket work)

Default for all feature/fix/chore tickets. **Squash and merge** into `dev` (one ticket = one squashed commit). When several PRs are ready and CI thrash is a concern, use the **stack PR + rebase and merge** path instead of serial squash merges.

**Title** — same shape as the commit title:

```text
feat|fix|chore(<ticket number>): <commit title>
```

Examples:

```text
chore(1): project tickets and docs index
feat(3): auth drizzle daos
fix(8): wire right-sheet chrome triggers
```

**Body** must include:

```markdown
## Summary

- <1–3 bullets of why / what landed>

## Test plan

- [x] Docs prepared/reviewed if customer-facing feature (else omit)
- [x] `bun run format` then `bun run ci` (required before opening the PR)
- [ ] <QA / verify steps — prefer checks from the ticket>
- [ ] <Live UI QA — required when the change is customer-facing; see below>
```

### Live UI QA (customer-facing)

If the PR ships anything a user can see or interact with in the Shell, console extensions, auth screens, Home, settings, **`/docs`**, etc., the **Test plan must include live UI QA** steps, for example:

- Where to look (route / extension / widget / docs slug)
- What should look or behave differently after merge
- Local `thatlad` / console `dev` until a staging URL exists

Skip live UI QA only for non-UI work (CI, pure API/backend with no customer-visible surface). Say so briefly in the test plan when skipped.

Base branch: **`dev`**.

---

## Pull requests → `main` (deployment / promotion)

Only when the user asks to promote / release `dev` → `main`. Do **not** open ticket work PRs against `main`.

**Always squash and merge** into `main`, even when the PR ships multiple tickets — production gets a single deployment commit for fast rollback to the prior working tip.

**Title** (verbatim shape):

```text
DEPLOYMENT dev->main: XX YY ZZ ...
```

Where `XX YY ZZ` are the **ticket numbers** being shipped (space-separated). Example:

```text
DEPLOYMENT dev->main: 1 2 3
```

**Body** must include:

```markdown
## Summary

- <why this promotion / what lands in production>

## Cherry-picked commits

| Ticket | Commit    | Title                              |
| ------ | --------- | ---------------------------------- |
| 3      | `abc1234` | feat(3): auth drizzle daos         |
| 2      | `def5678` | feat(2): platform postgres migrate |

## Merge conflicts

- <none> **or** describe conflicts resolved (files + how)

## Test plan

- [x] `bun run format` then `bun run ci` (required before opening the PR)
```

Notes for agents:

- Run **`bun run format`** then **`bun run ci`**, and only open the PR when green (same rule as `dev` PRs).
- Prefer a clean promotion of `dev` into `main` (or an agreed cherry-pick set). Document every shipped ticket and its **pre-squash** commit(s) on `dev` in the table (those SHAs identify what was included; the squash on `main` creates a new SHA).
- If history was rewritten or only a subset of `dev` is promoted, say so in Summary and keep the table accurate.
- Squash-merge the deployment PR by default (`gh pr merge --squash`). Prefer not to land a multi-commit merge commit on `main`.
- After merge, only CI runs until a deploy workflow exists.

---

## Agent rules

1. Read this skill before `git commit` or `gh pr create` / `gh pr merge` for thatlad ticket or deployment work.
2. **Before every `gh pr create` (or pushing commits that open/update a PR to `dev` or `main`): run `bun run format`, commit any formatting churn, then run `bun run ci` and only proceed when it passes.** Most local CI failures are Prettier `format:check` — formatting first avoids the round-trip.
3. Default merge is **squash** (`--squash`): per-ticket into `dev`; whole deployment PR into `main`. Use **rebase** (`--rebase`) for stack PRs into `dev` (or when the user asks). Never squash-merge a multi-ticket stack into `dev`.
4. Do not amend/force-push shared `dev`/`main` unless the user explicitly requests a history rewrite.
5. Match existing user commit rules (HEREDOC messages, no `-i`, no secrets).
6. After merging to `dev`, leave `main` alone unless the user asks for a **DEPLOYMENT** PR.
7. Ticket folder status: keep the ticket in `in-progress/` through commit/PR/merge. Never move it to `done/` — ticket reconciliation owns that (see `.cursor/rules/project-tickets.mdc`).
