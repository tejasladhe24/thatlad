import type {
  ConsoleSession,
  JsonResult,
  PermissionGroupController,
} from "@thatlad/module-auth"

import {
  checkPermissionBodySchema,
  createPermissionGroupBodySchema,
  permissionGroupMemberBodySchema,
  replacePermissionGroupPermissionsBodySchema,
  updatePermissionGroupBodySchema,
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

/**
 * Organization-scoped permission group + effective-permission routes.
 * Kept outside PlatformRouter to stay under the 500-line file cap.
 */
export async function handlePermissionGroupRoutes(
  req: Request,
  method: string,
  pathname: string,
  session: ConsoleSession,
  controller: PermissionGroupController
): Promise<Response | null> {
  const groupsMatch = pathname.match(
    /^\/api\/platform\/organizations\/([^/]+)\/permission-groups$/
  )
  if (method === "GET" && groupsMatch) {
    return jsonResponse(await controller.list(session, groupsMatch[1]!))
  }
  if (method === "POST" && groupsMatch) {
    const body = await readJson(req)
    const parsed = createPermissionGroupBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    return jsonResponse(
      await controller.create(session, groupsMatch[1]!, parsed.data)
    )
  }

  const groupMatch = pathname.match(
    /^\/api\/platform\/organizations\/([^/]+)\/permission-groups\/([^/]+)$/
  )
  if (method === "GET" && groupMatch) {
    return jsonResponse(await controller.get(session, groupMatch[2]!))
  }
  if (method === "PATCH" && groupMatch) {
    const body = await readJson(req)
    const parsed = updatePermissionGroupBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    return jsonResponse(
      await controller.update(session, groupMatch[2]!, parsed.data)
    )
  }
  if (method === "DELETE" && groupMatch) {
    return jsonResponse(await controller.delete(session, groupMatch[2]!))
  }

  const groupPermsMatch = pathname.match(
    /^\/api\/platform\/organizations\/([^/]+)\/permission-groups\/([^/]+)\/permissions$/
  )
  if (method === "PUT" && groupPermsMatch) {
    const body = await readJson(req)
    const parsed = replacePermissionGroupPermissionsBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    return jsonResponse(
      await controller.replacePermissions(
        session,
        groupPermsMatch[2]!,
        parsed.data.permissions
      )
    )
  }

  const groupMembersMatch = pathname.match(
    /^\/api\/platform\/organizations\/([^/]+)\/permission-groups\/([^/]+)\/members$/
  )
  if (method === "POST" && groupMembersMatch) {
    const body = await readJson(req)
    const parsed = permissionGroupMemberBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    return jsonResponse(
      await controller.addMember(
        session,
        groupMembersMatch[2]!,
        parsed.data.consoleUserId
      )
    )
  }

  const groupMemberMatch = pathname.match(
    /^\/api\/platform\/organizations\/([^/]+)\/permission-groups\/([^/]+)\/members\/([^/]+)$/
  )
  if (method === "DELETE" && groupMemberMatch) {
    return jsonResponse(
      await controller.removeMember(
        session,
        groupMemberMatch[2]!,
        groupMemberMatch[3]!
      )
    )
  }

  const myPermsMatch = pathname.match(
    /^\/api\/platform\/organizations\/([^/]+)\/permissions\/me$/
  )
  if (method === "GET" && myPermsMatch) {
    return jsonResponse(
      await controller.getMyPermissions(session, myPermsMatch[1]!)
    )
  }

  const memberPermsMatch = pathname.match(
    /^\/api\/platform\/organizations\/([^/]+)\/permissions\/members\/([^/]+)$/
  )
  if (method === "GET" && memberPermsMatch) {
    return jsonResponse(
      await controller.getMemberPermissions(
        session,
        memberPermsMatch[1]!,
        memberPermsMatch[2]!
      )
    )
  }

  const checkMatch = pathname.match(
    /^\/api\/platform\/organizations\/([^/]+)\/permissions\/check$/
  )
  if (method === "POST" && checkMatch) {
    const body = await readJson(req)
    const parsed = checkPermissionBodySchema.safeParse(body)
    if (!parsed.success) return badRequest(zodErrorMessage(parsed.error))
    return jsonResponse(
      await controller.checkPermission(
        session,
        checkMatch[1]!,
        parsed.data.permission
      )
    )
  }

  return null
}
