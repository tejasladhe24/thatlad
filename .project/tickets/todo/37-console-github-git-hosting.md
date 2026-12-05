# 37 — Console Git hosting links (GitHub first)

**Status:** todo  
**Phase:** 3  
**Depends on:** [29](../in-progress/29-console-environments-extension.md) (Environments branch mapping exists as text); prefer after [24](../done/24-console-org-gate-and-team-admin.md) (active Organization)

## Goal

Add **Git hosting link** as an Organization-scoped console concept, separate from **Cloud link**. Git hosting backs Environments / Deployments (repos, branches, PRs). Cloud providers do **not** cover this. **First provider: GitHub**; GitLab / Bitbucket / etc. stay structured for follow-on only.

## Scope

1. Plane A glossary: **Git hosting link** — Organization-owned connection to a git host; never synonym for Cloud link, Organization, Workspace, or “tenant”
2. Console surface under the Organization: list / connect / rotate / revoke Git hosting links
3. On connect: choose provider (**GitHub** first in UI; other hosts allowed in the model as stubbed/disabled)
4. Persist GitHub identity (installation / OAuth app / org) + credentials encrypted; **redact on read**
5. Gateway API to **list branches** and **create branches** for a linked repo
6. Project binds **1:1** to a repo under a Git hosting link (owner/name or repo id) so Environments/Deployments know which remote to query
7. Replace Environments session stub (`stub-git-hosting.ts`) with live APIs for:
   - **Sync** — connect provider (if needed) → create repo **or** select existing → **dry-run plan** → confirm apply (create missing branches)
   - **Refresh** — icon check of remote vs Environments branch map; surface missing/conflict issues
8. Environments create/edit can pick an exact branch from the remote list when linked (text fallback if unbound)
9. Controller → Manager → Service → DAO; wire concretes only in a composition root

## Out of scope

- GitLab / Bitbucket / Azure DevOps live backends (model or stub only)
- Full Deployments classification / PR preview workflows
- Cloud link / vault / storage providers ([34](./34-console-cloud-links.md)–[36](./36-remove-file-vault.md))
- thatlad-hosted git

## Done when

- [ ] Org Members can connect a GitHub Git hosting link; secrets never echoed on list/get; revoke/rotate works
- [ ] A Project can bind to one GitHub repo under that link
- [ ] Environments **Sync** dry-run + apply works against GitHub (create repo or select existing)
- [ ] Environments **Refresh** reports remote branch health vs configured Environments
- [ ] Environments UI can use the branch list when a Project is linked (text fallback OK if unbound)
- [ ] Live UI QA in the PR; product copy only (no ticket/stub narration)

## Verify

- Connect GitHub for an Organization; reopen — metadata visible, tokens redacted
- Sync → create or select repo → review dry run → Sync creates missing branches
- Refresh shows missing branches until Sync; then In sync
- Environments create/edit can pick an exact branch from that list when linked
- Revoke removes access without leaking prior credentials in responses
