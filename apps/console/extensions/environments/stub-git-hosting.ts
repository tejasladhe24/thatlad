import type { ProjectEnvironment } from "@thatlad/environments"

import type {
  BranchSyncPlan,
  BranchSyncPlanItem,
  GitBranchStatusReport,
  GitHostingProviderId,
  ProjectGitLink,
  SyncRepoMode,
} from "./types"

/**
 * Session stub for Environments ↔ git hosting until ticket 37 lands a real
 * GitHub module. No remotes are created; plans/status are simulated in-memory.
 */

type ProjectGitState = {
  link: ProjectGitLink | null
  /** Simulated remote branch names for the bound repo. */
  remoteBranches: Set<string>
  lastStatus: GitBranchStatusReport | null
}

const stateByProject = new Map<string, ProjectGitState>()

function stateFor(projectId: string): ProjectGitState {
  let state = stateByProject.get(projectId)
  if (!state) {
    state = {
      link: null,
      remoteBranches: new Set(),
      lastStatus: null,
    }
    stateByProject.set(projectId, state)
  }
  return state
}

/** Demo repos shown when selecting an existing repo (provider connected). */
export const STUB_EXISTING_REPOS = [
  "acme/platform",
  "acme/console",
  "acme/workers",
] as const

export function getProjectGitLink(projectId: string): ProjectGitLink | null {
  return stateFor(projectId).link
}

export function connectStubGitProvider(
  projectId: string,
  providerId: GitHostingProviderId = "github"
): ProjectGitLink {
  const state = stateFor(projectId)
  state.link = {
    providerId,
    repoFullName: state.link?.repoFullName ?? null,
    connectedAt: new Date().toISOString(),
  }
  return state.link
}

export function listStubExistingRepos(projectId: string): string[] {
  const link = stateFor(projectId).link
  if (!link) return []
  return [...STUB_EXISTING_REPOS]
}

export function buildStubSyncPlan(input: {
  projectId: string
  environments: ProjectEnvironment[]
  mode: SyncRepoMode
  repoFullName: string
}): BranchSyncPlan {
  const state = stateFor(input.projectId)
  const repoFullName = input.repoFullName.trim()
  const remote =
    input.mode === "create" ? new Set<string>() : new Set(state.remoteBranches)

  // Selecting an existing stub repo pretends main already exists.
  if (input.mode === "select" && remote.size === 0) {
    remote.add("main")
  }

  const items: BranchSyncPlanItem[] = input.environments.map((env) => {
    if (remote.has(env.branch)) {
      return {
        environmentId: env.id,
        environmentName: env.name,
        branch: env.branch,
        action: "exists",
        detail: "Branch already exists on the remote",
      }
    }
    return {
      environmentId: env.id,
      environmentName: env.name,
      branch: env.branch,
      action: "create",
      detail: "Will create this branch on the remote",
    }
  })

  return {
    repoFullName,
    mode: input.mode,
    items,
  }
}

export function applyStubSync(input: {
  projectId: string
  plan: BranchSyncPlan
}): ProjectGitLink {
  const state = stateFor(input.projectId)
  if (!state.link) {
    throw new Error("Connect a git provider before syncing")
  }

  if (input.plan.mode === "create") {
    state.remoteBranches = new Set()
  }

  for (const item of input.plan.items) {
    if (item.action === "create" || item.action === "exists") {
      state.remoteBranches.add(item.branch)
    }
  }

  state.link = {
    ...state.link,
    repoFullName: input.plan.repoFullName,
  }
  state.lastStatus = null
  return state.link
}

export function refreshStubGitStatus(input: {
  projectId: string
  environments: ProjectEnvironment[]
}): GitBranchStatusReport {
  const state = stateFor(input.projectId)
  const checkedAt = new Date().toISOString()

  if (!state.link) {
    const report: GitBranchStatusReport = {
      severity: "unlinked",
      summary: "Connect a git provider, then Sync to link a repository.",
      checkedAt,
      items: [],
    }
    state.lastStatus = report
    return report
  }

  if (!state.link.repoFullName) {
    const report: GitBranchStatusReport = {
      severity: "warning",
      summary: "Git provider is connected. Sync to link a repository.",
      checkedAt,
      items: [],
    }
    state.lastStatus = report
    return report
  }

  if (input.environments.length === 0) {
    const report: GitBranchStatusReport = {
      severity: "warning",
      summary: "No environments to check. Add environments, then Sync.",
      checkedAt,
      items: [],
    }
    state.lastStatus = report
    return report
  }

  const items = input.environments.map((env) => {
    const ok = state.remoteBranches.has(env.branch)
    return {
      environmentId: env.id,
      environmentName: env.name,
      branch: env.branch,
      ok,
      message: ok
        ? "Branch is present on the remote"
        : "Branch is missing on the remote",
    }
  })

  const missing = items.filter((item) => !item.ok)
  const report: GitBranchStatusReport = {
    severity: missing.length === 0 ? "ok" : "error",
    summary:
      missing.length === 0
        ? `All ${items.length} environment branches match ${state.link.repoFullName}.`
        : `${missing.length} of ${items.length} branches are missing on ${state.link.repoFullName}.`,
    checkedAt,
    items,
  }
  state.lastStatus = report
  return report
}

export function getLastStubGitStatus(
  projectId: string
): GitBranchStatusReport | null {
  return stateFor(projectId).lastStatus
}
