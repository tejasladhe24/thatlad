import type {
  CreatedPreset,
  DateRangeValue,
  DeploymentListItem,
  DeploymentsFilterState,
} from "../types"

function startOfDay(date: Date): Date {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

function endOfDay(date: Date): Date {
  const next = new Date(date)
  next.setHours(23, 59, 59, 999)
  return next
}

/** Floor to the start of the current hour (minutes/seconds/ms → 0). */
function startOfHour(date: Date): Date {
  const next = new Date(date)
  next.setMinutes(0, 0, 0)
  return next
}

/**
 * Preset ranges are hour-aligned.
 * At 2:37 PM, the previous-hour boundary is 1:00 PM:
 * - last hour → 1:00 PM → now
 * - last 24 hours → 1:00 PM yesterday → now
 * - last 7 / 30 days → 1:00 PM on that past day → now
 */
export function rangeForCreatedPreset(
  preset: CreatedPreset,
  now: Date = new Date()
): DateRangeValue {
  if (preset === "custom") {
    return { from: undefined, to: undefined }
  }

  const to = new Date(now)
  const previousHourStart = startOfHour(now)
  previousHourStart.setHours(previousHourStart.getHours() - 1)

  const from = new Date(previousHourStart)
  if (preset === "last_24_hours") {
    from.setDate(from.getDate() - 1)
  } else if (preset === "last_7_days") {
    from.setDate(from.getDate() - 7)
  } else if (preset === "last_30_days") {
    from.setDate(from.getDate() - 30)
  }

  return { from, to }
}

export function matchesCreatedFilter(
  createdAt: string,
  preset: CreatedPreset | null,
  customRange: DateRangeValue,
  now = Date.now()
): boolean {
  if (!preset) return true

  const created = new Date(createdAt).getTime()
  if (Number.isNaN(created)) return false

  if (preset === "custom") {
    if (!customRange.from || !customRange.to) return true
    return (
      created >= startOfDay(customRange.from).getTime() &&
      created <= endOfDay(customRange.to).getTime()
    )
  }

  const range = rangeForCreatedPreset(preset, new Date(now))
  if (!range.from || !range.to) return true
  return created >= range.from.getTime() && created <= range.to.getTime()
}

export function filterDeployments(
  items: DeploymentListItem[],
  filters: DeploymentsFilterState,
  now = Date.now()
): DeploymentListItem[] {
  const branchNeedle = filters.branchQuery.trim().toLowerCase()

  return items.filter((item) => {
    if (
      filters.statuses.length > 0 &&
      !filters.statuses.includes(item.status)
    ) {
      return false
    }

    if (
      !matchesCreatedFilter(
        item.createdAt,
        filters.createdPreset,
        filters.customRange,
        now
      )
    ) {
      return false
    }

    if (
      filters.authors.length > 0 &&
      (!item.author || !filters.authors.includes(item.author))
    ) {
      return false
    }

    if (branchNeedle) {
      const ref = item.ref?.toLowerCase() ?? ""
      if (!ref.includes(branchNeedle)) return false
    }

    return true
  })
}

export function isDeploymentsFilterActive(
  filters: DeploymentsFilterState
): boolean {
  if (filters.statuses.length > 0) return true
  if (filters.authors.length > 0) return true
  if (filters.branchQuery.trim().length > 0) return true
  if (!filters.createdPreset) return false
  if (filters.createdPreset !== "custom") return true
  return Boolean(filters.customRange.from && filters.customRange.to)
}

export function filterSearchOptions(
  options: string[],
  query: string,
  limit = 5
): string[] {
  const needle = query.trim().toLowerCase()
  const matched = needle
    ? options.filter((option) => option.toLowerCase().includes(needle))
    : options
  return matched.slice(0, limit)
}

export function toggleSelection(
  selected: string[],
  value: string,
  checked: boolean
): string[] {
  if (checked) {
    if (selected.includes(value)) return selected
    return [...selected, value]
  }
  return selected.filter((item) => item !== value)
}

function formatDateRangeLabel(from: Date, to: Date, withTime: boolean): string {
  if (withTime) {
    const format = (date: Date) =>
      date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    return `${format(from)} – ${format(to)}`
  }

  const format = (date: Date) =>
    date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    })
  return `${format(from)} – ${format(to)}`
}

/** Trigger label: always the concrete date range when a filter is active. */
export function createdPresetLabel(
  preset: CreatedPreset | null,
  customRange: DateRangeValue,
  now: Date = new Date()
): string {
  if (!preset) return "Created"

  if (preset === "custom") {
    if (customRange.from && customRange.to) {
      return formatDateRangeLabel(customRange.from, customRange.to, false)
    }
    return "Custom range"
  }

  const range = rangeForCreatedPreset(preset, now)
  if (!range.from || !range.to) return "Created"

  return formatDateRangeLabel(range.from, range.to, true)
}
