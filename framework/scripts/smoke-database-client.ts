import { AuthClient } from "@thatlad/auth"
import { DatabaseClient } from "@thatlad/database"

import { GatewayServer } from "../src/gateway/gateway-server"
import { signUpConsoleUser } from "./smoke-session"

const base = "http://127.0.0.1:8789"

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

async function main() {
  const gw = new GatewayServer()
  let running = await gw.start({ port: 8789 })
  console.log("gateway up", running.port)

  const suffix = Date.now().toString(36)
  const { cookie } = await signUpConsoleUser(base, {
    email: `db-client-${suffix}@example.com`,
    password: "SmokeTestPass1!",
    name: "Database Client Smoke",
  })
  console.log("signed up")

  const auth = new AuthClient({ platformUrl: base, cookie })
  const database = new DatabaseClient({ platformUrl: base, cookie })

  try {
    const org = await auth.createOrganization({
      name: `ClientA-${suffix}`,
    })
    assert(typeof org.id === "string" && org.id.length > 0, "create org id")
    console.log("org", org.id)

    const project = await auth.createProject({
      organizationId: org.id,
      name: `model-router-${suffix}`,
      modules: ["auth", "database"],
    })
    assert(
      typeof project.id === "string" && project.id.length > 0,
      "create project id"
    )
    console.log("project", project.id)

    const opaqueRef = `vault_ref_${suffix}`
    const registered = await database.registerConnection({
      projectId: project.id,
      label: `primary-${suffix}`,
      connectionRef: opaqueRef,
      engine: "postgres",
    })
    assert(
      typeof registered.id === "string" && registered.id.length > 0,
      "register connection id"
    )
    assert(registered.connectionRef === opaqueRef, "opaque ref preserved")
    assert(!registered.connectionRef.includes("://"), "no plaintext url")
    console.log("connection", registered.id)

    const listed = await database.listConnections(project.id)
    assert(
      listed.items.some((item) => item.id === registered.id),
      "list includes registered"
    )
    console.log("connections", listed.items.length)

    const fetched = await database.getConnection(registered.id)
    assert(fetched.id === registered.id, "get connection id")
    console.log("get ok")

    await running.close()
    console.log("gateway restarted")
    running = await gw.start({ port: 8789 })

    const afterRestart = new DatabaseClient({ platformUrl: base, cookie })
    const persisted = await afterRestart.listConnections(project.id)
    assert(
      persisted.items.some(
        (item) => item.id === registered.id && item.connectionRef === opaqueRef
      ),
      "connection persists across restart"
    )
    console.log("persisted", persisted.items.length)

    console.log("ok")
  } finally {
    await running.close()
  }
}

void main()
