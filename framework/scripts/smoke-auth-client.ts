import { AuthClient } from "@thatlad/auth"

import { GatewayServer } from "../src/gateway/gateway-server"
import { signUpConsoleUser } from "./smoke-session"

const base = "http://127.0.0.1:8788"

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

async function main() {
  const gw = new GatewayServer()
  const running = await gw.start({ port: 8788 })
  console.log("gateway up", running.port)

  const suffix = Date.now().toString(36)
  const { cookie, userId } = await signUpConsoleUser(base, {
    email: `auth-client-${suffix}@example.com`,
    password: "SmokeTestPass1!",
    name: "Auth Client Smoke",
  })
  console.log("signed up", userId)

  const client = new AuthClient({ platformUrl: base, cookie })

  try {
    const org = await client.createOrganization({
      name: `ClientA-${suffix}`,
    })
    assert(typeof org.id === "string" && org.id.length > 0, "create org id")
    console.log("org", org.id)

    const listed = await client.listOrganizations()
    assert(
      listed.items.some((item) => item.id === org.id),
      "list orgs includes created"
    )
    console.log("orgs", listed.items.length)

    const member = await client.inviteMember(org.id, {
      consoleUserId: "user_console_dev",
      role: "developer",
    })
    assert(
      typeof member.id === "string" && member.id.length > 0,
      "invite member id"
    )
    console.log("member", member.id)

    const members = await client.listMembers(org.id)
    assert(members.items.length >= 2, "expected owner + invited member")
    console.log("members", members.items.length)

    const project = await client.createProject({
      organizationId: org.id,
      name: `model-router-${suffix}`,
      modules: ["auth"],
    })
    assert(
      typeof project.id === "string" && project.id.length > 0,
      "create project id"
    )
    console.log("project", project.id)

    const workspace = await client.createWorkspace({
      projectId: project.id,
      name: `Acme-${suffix}`,
      adminUserId: "user_app_admin",
    })
    assert(
      typeof workspace.id === "string" && workspace.id.length > 0,
      "create workspace id"
    )
    console.log("workspace", workspace.id)

    const workspaces = await client.listWorkspaces(project.id)
    assert(
      workspaces.items.some((item) => item.id === workspace.id),
      "list workspaces includes created"
    )
    console.log("workspaces", workspaces.items.length)

    console.log("ok")
  } finally {
    await running.close()
  }
}

void main()
