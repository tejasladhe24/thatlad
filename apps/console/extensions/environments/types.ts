export type EnvironmentSort =
  "name_asc" | "name_desc" | "branch_asc" | "updated_desc"

export type EnvironmentFilterState = {
  /** Case-insensitive match on name, slug, or branch. */
  query: string
  /** Empty = all branches. */
  branches: string[]
  sort: EnvironmentSort
}

export type GitHostingProviderId = "github" | "gitlab"

export type ProjectGitLink = {
  providerId: GitHostingProviderId
  /** owner/name when bound; null until Sync chooses a repo */
  repoFullName: string | null
  connectedAt: string
}

export type SyncRepoMode = "create" | "select"

export type BranchSyncAction = "create" | "exists" | "conflict" | "skip"

export type BranchSyncPlanItem = {
  environmentId: string
  environmentName: string
  branch: string
  action: BranchSyncAction
  detail: string
}

export type BranchSyncPlan = {
  repoFullName: string
  mode: SyncRepoMode
  items: BranchSyncPlanItem[]
}

export type GitBranchStatusSeverity = "ok" | "warning" | "error" | "unlinked"

export type GitBranchStatusItem = {
  environmentId: string
  environmentName: string
  branch: string
  ok: boolean
  message: string
}

export type GitBranchStatusReport = {
  severity: GitBranchStatusSeverity
  summary: string
  checkedAt: string
  items: GitBranchStatusItem[]
}
