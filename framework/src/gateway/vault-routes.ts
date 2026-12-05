import type {
  ConsoleAuthzService,
  ConsoleSession,
  JsonResult,
} from "@thatlad/module-auth"
import type { VaultController } from "@thatlad/module-vault"

import {
  createProjectVaultBodySchema,
  createVaultEntryBodySchema,
  migrateProjectVaultBodySchema,
  updateVaultEntryBodySchema,
  zodErrorMessage,
} from "./platform-schemas"

async function readJson(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text()
  if (!text) return {}
  return JSON.parse(text) as Record<string, unknown>
}

function jsonResponse(result: JsonResult): Response {
  return Response.json(result.body, { status: result.status })
}

function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 })
}

async function requireVaultWrite(
  consoleAuthz: ConsoleAuthzService,
  session: ConsoleSession,
  organizationId: string
): Promise<Response | null> {
  const result = await consoleAuthz.requirePermission(
    {
      consoleUserId: session.userId,
      superAdmin: session.superAdmin,
    },
    organizationId,
    "vault.write"
  )
  if (!result.ok) {
    return Response.json({ error: "AUTH_FORBIDDEN" }, { status: 403 })
  }
  return null
}

/** Vault HTTP routes — extracted to keep PlatformRouter under the file-size cap. */
export async function handleVaultRoutes(
  req: Request,
  method: string,
  pathname: string,
  session: ConsoleSession,
  vaultController: VaultController,
  consoleAuthz: ConsoleAuthzService
): Promise<Response | null> {
  if (method === "GET" && pathname === "/api/platform/vault/entries") {
    const url = new URL(req.url)
    return jsonResponse(
      await vaultController.listEntries({
        organizationId: url.searchParams.get("organizationId") ?? undefined,
        projectId: url.searchParams.get("projectId") ?? undefined,
      })
    )
  }

  if (method === "POST" && pathname === "/api/platform/vault/entries") {
    const body = await readJson(req)
    const parsed = createVaultEntryBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    const denied = await requireVaultWrite(
      consoleAuthz,
      session,
      parsed.data.organizationId
    )
    if (denied) return denied
    return jsonResponse(await vaultController.createEntry(parsed.data))
  }

  const entryMatch = pathname.match(
    /^\/api\/platform\/vault\/entries\/([^/]+)$/
  )
  if (method === "GET" && entryMatch) {
    return jsonResponse(await vaultController.getEntry(entryMatch[1]!))
  }
  if (method === "PATCH" && entryMatch) {
    const existing = await vaultController.getEntry(entryMatch[1]!)
    if (existing.status !== 200) return jsonResponse(existing)
    const organizationId =
      typeof existing.body.organizationId === "string"
        ? existing.body.organizationId
        : null
    if (!organizationId) {
      return Response.json({ error: "organizationId missing" }, { status: 400 })
    }
    const denied = await requireVaultWrite(
      consoleAuthz,
      session,
      organizationId
    )
    if (denied) return denied
    const body = await readJson(req)
    const parsed = updateVaultEntryBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    return jsonResponse(
      await vaultController.updateEntry(entryMatch[1]!, parsed.data)
    )
  }

  if (method === "GET" && pathname === "/api/platform/vaults") {
    const url = new URL(req.url)
    return jsonResponse(
      await vaultController.listProjectVaults({
        organizationId: url.searchParams.get("organizationId") ?? undefined,
      })
    )
  }

  const projectVaultMatch = pathname.match(
    /^\/api\/platform\/projects\/([^/]+)\/vault$/
  )
  if (method === "GET" && projectVaultMatch) {
    return jsonResponse(
      await vaultController.getProjectVault(projectVaultMatch[1]!)
    )
  }
  if (method === "POST" && projectVaultMatch) {
    const body = await readJson(req)
    const parsed = createProjectVaultBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    const denied = await requireVaultWrite(
      consoleAuthz,
      session,
      parsed.data.organizationId
    )
    if (denied) return denied
    return jsonResponse(
      await vaultController.createProjectVault(
        projectVaultMatch[1]!,
        parsed.data
      )
    )
  }

  const migrateMatch = pathname.match(
    /^\/api\/platform\/projects\/([^/]+)\/vault\/migrate$/
  )
  if (method === "POST" && migrateMatch) {
    const existing = await vaultController.getProjectVault(migrateMatch[1]!)
    if (existing.status !== 200) return jsonResponse(existing)
    const organizationId =
      typeof existing.body.organizationId === "string"
        ? existing.body.organizationId
        : null
    if (!organizationId) {
      return Response.json({ error: "organizationId missing" }, { status: 400 })
    }
    const denied = await requireVaultWrite(
      consoleAuthz,
      session,
      organizationId
    )
    if (denied) return denied
    const body = await readJson(req)
    const parsed = migrateProjectVaultBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    return jsonResponse(
      await vaultController.migrateProjectVault(migrateMatch[1]!, parsed.data)
    )
  }

  return null
}
