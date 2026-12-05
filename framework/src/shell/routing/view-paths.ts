import {
  SHELL_EXTENSIONS_VIEW,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
  isShellBuiltinView,
} from "../builtins"
import { parseSearchString, stringifySearchRecord } from "./search"

/** Path prefix for extension page views (`/ext/<extensionId>`). */
export const EXTENSION_PATH_PREFIX = "/ext/"

/**
 * Where a workspace URL points inside the Shell.
 * `section` / `entry` used for settings search params; extension nested
 * paths (`/ext/<id>/<section>/<entry>`) still resolve `view` to `<id>`.
 */
export type RouteTarget = {
  view: string
  section?: string
  entry?: string
}

function trimTrailingSlash(pathname: string): string {
  if (!pathname || pathname === "/") return "/"
  return pathname.replace(/\/+$/, "") || "/"
}

/**
 * Shell-hosted views that own a canonical path. Everything else is an
 * extension page (`/ext/<id>`).
 */
export const SHELL_PATH_VIEWS = [
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
  SHELL_EXTENSIONS_VIEW,
] as const

export function isShellPathView(view: string): boolean {
  return isShellBuiltinView(view)
}

/** Canonical workspace path for a Shell view id. */
export function viewToPath(view: string): string {
  if (view === SHELL_HOME_VIEW) return "/"
  if (view === SHELL_SETTINGS_VIEW) return "/settings"
  if (view === SHELL_EXTENSIONS_VIEW) return "/extensions"
  return `${EXTENSION_PATH_PREFIX}${encodeURIComponent(view)}`
}

/**
 * Shell view for a workspace pathname, or `null` when the path is not a
 * workspace path (unknown / outside shell).
 */
export function pathToView(pathname: string): string | null {
  const path = trimTrailingSlash(pathname)
  if (path === "/") return SHELL_HOME_VIEW
  if (path === "/settings") return SHELL_SETTINGS_VIEW
  if (path === "/extensions") return SHELL_EXTENSIONS_VIEW
  if (!path.startsWith(EXTENSION_PATH_PREFIX)) return null
  const rest = path.slice(EXTENSION_PATH_PREFIX.length)
  if (!rest) return null
  const [id] = rest.split("/")
  if (!id) return null
  try {
    return decodeURIComponent(id)
  } catch {
    return null
  }
}

/** Parse a location into a {@link RouteTarget}; `null` for non-workspace paths. */
export function targetFromLocation(
  pathname: string,
  search: string
): RouteTarget | null {
  const view = pathToView(pathname)
  if (view === null) return null
  if (view !== SHELL_SETTINGS_VIEW) return { view }
  const params = parseSearchString(search)
  const section = params.section || undefined
  return {
    view,
    section,
    entry: section ? params.entry || undefined : undefined,
  }
}

/** Canonical href (path + search) for a {@link RouteTarget}. */
export function targetHref(target: RouteTarget): string {
  const path = viewToPath(target.view)
  if (target.view !== SHELL_SETTINGS_VIEW) return path
  return `${path}${stringifySearchRecord({
    section: target.section,
    entry: target.section ? target.entry : undefined,
  })}`
}

/** True when two targets point at the same view / settings selection. */
export function targetsEqual(a: RouteTarget, b: RouteTarget): boolean {
  if (a.view !== b.view) return false
  if (a.view !== SHELL_SETTINGS_VIEW) return true
  return a.section === b.section && a.entry === b.entry
}
