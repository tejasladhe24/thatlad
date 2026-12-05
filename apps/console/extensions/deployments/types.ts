/** Console list row — broader than `@thatlad/deployments` until adapters ship. */
export type DeploymentEnvironment = "production" | "preview"

/**
 * Console-facing statuses (Vercel-like, simplified).
 * Initializing → building; blocked → error.
 */
export type DeploymentListStatus =
  | "ready"
  | "error"
  | "building"
  | "queued"
  | "canceled"

export type DeploymentListItem = {
  id: string
  projectId: string
  projectName: string
  status: DeploymentListStatus
  environment: DeploymentEnvironment
  /** Git branch / ref placeholder until CI wiring lands. */
  ref: string | null
  author: string | null
  createdAt: string
  /**
   * Always `"demo"` for stub rows. Real adapter rows will use `"live"`.
   * Empty list today — never invent a successful cloud deploy.
   */
  source: "demo" | "live"
}

/** Empty selection means all statuses (no filter). */
export type StatusSelection = DeploymentListStatus[]

export type CreatedPreset =
  | "last_hour"
  | "last_24_hours"
  | "last_7_days"
  | "last_30_days"
  | "custom"

export type DateRangeValue = {
  from: Date | undefined
  to: Date | undefined
}

/** Empty selection means all authors (no filter). */
export type AuthorSelection = string[]

export type DeploymentsFilterState = {
  statuses: StatusSelection
  createdPreset: CreatedPreset | null
  customRange: DateRangeValue
  authors: AuthorSelection
  /** Free-text branch / ref search. Empty means no branch filter. */
  branchQuery: string
}
