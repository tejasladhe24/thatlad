import type { AuthController, JsonResult } from "@thatlad/module-auth"

async function readJson(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text()
  if (!text) return {}
  return JSON.parse(text) as Record<string, unknown>
}

function jsonResponse(result: JsonResult): Response {
  return Response.json(result.body, { status: result.status })
}

/**
 * Minimal Plane A HTTP routes for the console POC.
 */
export class PlatformRouter {
  constructor(private readonly authController: AuthController) {}

  async handle(req: Request, pathname: string): Promise<Response | null> {
    if (!pathname.startsWith("/api/platform")) return null

    const method = req.method.toUpperCase()

    if (method === "GET" && pathname === "/api/platform/organizations") {
      return jsonResponse(await this.authController.listOrganizations())
    }

    if (method === "POST" && pathname === "/api/platform/organizations") {
      const body = await readJson(req)
      return jsonResponse(
        await this.authController.createOrganization({
          name: typeof body.name === "string" ? body.name : undefined,
          ownerConsoleUserId:
            typeof body.ownerConsoleUserId === "string"
              ? body.ownerConsoleUserId
              : undefined,
        })
      )
    }

    const orgMatch = pathname.match(/^\/api\/platform\/organizations\/([^/]+)$/)
    if (method === "GET" && orgMatch) {
      return jsonResponse(
        await this.authController.getOrganization(orgMatch[1]!)
      )
    }

    const orgProjectsMatch = pathname.match(
      /^\/api\/platform\/organizations\/([^/]+)\/projects$/
    )
    if (method === "GET" && orgProjectsMatch) {
      return jsonResponse(
        await this.authController.listProjects(orgProjectsMatch[1]!)
      )
    }
    if (method === "POST" && orgProjectsMatch) {
      const body = await readJson(req)
      return jsonResponse(
        await this.authController.createProject({
          organizationId: orgProjectsMatch[1],
          name: typeof body.name === "string" ? body.name : undefined,
          modules: Array.isArray(body.modules)
            ? body.modules.filter(
                (item): item is string => typeof item === "string"
              )
            : undefined,
        })
      )
    }

    const projectModulesMatch = pathname.match(
      /^\/api\/platform\/projects\/([^/]+)\/modules$/
    )
    if (method === "PUT" && projectModulesMatch) {
      const body = await readJson(req)
      return jsonResponse(
        await this.authController.setProjectModules(projectModulesMatch[1]!, {
          modules: Array.isArray(body.modules)
            ? body.modules.filter(
                (item): item is string => typeof item === "string"
              )
            : undefined,
        })
      )
    }

    return Response.json({ error: "not_found" }, { status: 404 })
  }
}
