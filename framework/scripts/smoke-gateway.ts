import { GatewayServer } from "../src/gateway/gateway-server"

const base = "http://127.0.0.1:8787"

async function jsonFetch(
  path: string,
  init?: RequestInit
): Promise<{ status: number; body: Record<string, unknown> }> {
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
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
    const createOrg = await jsonFetch("/api/platform/organizations", {
      method: "POST",
      body: JSON.stringify({
        name: "ClientA",
        ownerConsoleUserId: "user_console_demo",
      }),
    })
    assert(createOrg.status === 201, `create org: ${createOrg.status}`)
    const orgId = createOrg.body.id as string
    console.log("org", createOrg.status, orgId)

    const createProj = await jsonFetch(
      `/api/platform/organizations/${orgId}/projects`,
      {
        method: "POST",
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
      `/api/platform/organizations/${orgId}/members`
    )
    assert(listMembers.status === 200, `list members: ${listMembers.status}`)
    const memberItems = listMembers.body.items as unknown[]
    assert(memberItems.length >= 2, "expected owner + invited member")
    console.log("members", listMembers.status, memberItems.length)

    const missingOrg = await jsonFetch(
      "/api/platform/organizations/org_missing/members"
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
      `/api/platform/projects/${projectId}/workspaces`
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
