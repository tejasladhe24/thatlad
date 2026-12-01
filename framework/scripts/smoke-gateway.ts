import { GatewayServer } from "../src/gateway/gateway-server"
import { signUpConsoleUser } from "./smoke-session"

const base = "http://127.0.0.1:8787"

async function jsonFetch(
  path: string,
  init?: RequestInit & { cookie?: string }
): Promise<{ status: number; body: Record<string, unknown> }> {
  const { cookie, ...rest } = init ?? {}
  const response = await fetch(`${base}${path}`, {
    ...rest,
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
      ...(rest.headers ?? {}),
    },
  })
  const body = (await response.json()) as Record<string, unknown>
  return { status: response.status, body }
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

async function main() {
  const gw = new GatewayServer()
  const running = await gw.start({ port: 8787 })
  console.log("gateway up", running.port)

  try {
    const suffix = Date.now().toString(36)
    const { cookie, userId } = await signUpConsoleUser(base, {
      email: `smoke-${suffix}@example.com`,
      password: "SmokeTestPass1!",
      name: "Smoke Owner",
    })
    console.log("signed up", userId)

    const unauthorized = await jsonFetch("/api/platform/organizations")
    assert(
      unauthorized.status === 401,
      `expected 401 got ${unauthorized.status}`
    )

    const createOrg = await jsonFetch("/api/platform/organizations", {
      method: "POST",
      cookie,
      body: JSON.stringify({ name: `ClientA-${suffix}` }),
    })
    assert(createOrg.status === 201, `create org: ${createOrg.status}`)
    const orgId = createOrg.body.id as string
    console.log("org", createOrg.status, orgId)

    const listOrgs = await jsonFetch("/api/platform/organizations", { cookie })
    assert(listOrgs.status === 200, `list orgs: ${listOrgs.status}`)
    const orgItems = listOrgs.body.items as Array<{ id: string }>
    assert(
      orgItems.some((item) => item.id === orgId),
      "list orgs includes created for session user"
    )

    const createProj = await jsonFetch(
      `/api/platform/organizations/${orgId}/projects`,
      {
        method: "POST",
        cookie,
        body: JSON.stringify({ name: "model-router", modules: ["auth"] }),
      }
    )
    assert(createProj.status === 201, `create project: ${createProj.status}`)
    const projectId = createProj.body.id as string
    console.log("proj", createProj.status, projectId)

    const invite = await jsonFetch(
      `/api/platform/organizations/${orgId}/members`,
      {
        method: "POST",
        cookie,
        body: JSON.stringify({
          consoleUserId: "user_console_dev",
          role: "developer",
        }),
      }
    )
    assert(invite.status === 201, `invite member: ${invite.status}`)
    const memberId = invite.body.id as string
    console.log("member", invite.status, memberId)

    const listMembers = await jsonFetch(
      `/api/platform/organizations/${orgId}/members`,
      { cookie }
    )
    assert(listMembers.status === 200, `list members: ${listMembers.status}`)
    const memberItems = listMembers.body.items as unknown[]
    assert(memberItems.length >= 2, "expected owner + invited member")
    console.log("members", listMembers.status, memberItems.length)

    const missingOrg = await jsonFetch(
      "/api/platform/organizations/org_missing/members",
      { cookie }
    )
    assert(missingOrg.status === 404, `missing org: ${missingOrg.status}`)
    assert(
      missingOrg.body.error === "AUTH_ORGANIZATION_NOT_FOUND",
      `missing org code: ${String(missingOrg.body.error)}`
    )
    console.log("missing org", missingOrg.status, missingOrg.body.error)

    const createWs = await jsonFetch(
      `/api/platform/projects/${projectId}/workspaces`,
      {
        method: "POST",
        cookie,
        body: JSON.stringify({
          name: "Acme",
          adminUserId: "user_app_admin",
        }),
      }
    )
    assert(createWs.status === 201, `create workspace: ${createWs.status}`)
    const workspaceId = createWs.body.id as string
    console.log("workspace", createWs.status, workspaceId)

    const listWs = await jsonFetch(
      `/api/platform/projects/${projectId}/workspaces`,
      { cookie }
    )
    assert(listWs.status === 200, `list workspaces: ${listWs.status}`)
    console.log(
      "workspaces",
      listWs.status,
      (listWs.body.items as unknown[]).length
    )

    const addMembership = await jsonFetch(
      `/api/platform/workspaces/${workspaceId}/memberships`,
      {
        method: "POST",
        cookie,
        body: JSON.stringify({
          userId: "user_app_member",
          role: "workspace_member",
        }),
      }
    )
    assert(
      addMembership.status === 201,
      `add membership: ${addMembership.status}`
    )
    console.log("membership", addMembership.status, addMembership.body.id)

    console.log("ok")
  } finally {
    await running.close()
  }
}

void main()
