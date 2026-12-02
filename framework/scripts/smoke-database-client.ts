import { AuthClient } from "@thatlad/auth"
import { DatabaseClient } from "@thatlad/database"

import { GatewayServer } from "../src/gateway/gateway-server"
import { signUpConsoleUser } from "./smoke-session"

const base = "http://127.0.0.1:8789"

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

async function main() {
  const suffix = Date.now().toString(36)
  process.env.VAULT_STUB_PATH = `.thatlad/vault-stub-smoke-${suffix}.json`

  const gw = new GatewayServer()
  let running = await gw.start({ port: 8789 })
  console.log("gateway up", running.port)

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

    const connectionUrl = `postgresql://user:pass@localhost:5432/app_${suffix}`
    const registered = await database.registerConnection({
      projectId: project.id,
      label: `primary-${suffix}`,
      connectionUrl,
      engine: "postgres",
    })
    assert(
      typeof registered.id === "string" && registered.id.length > 0,
      "register connection id"
    )
    assert(
      registered.connectionRef.startsWith("vault_"),
      "opaque vault ref prefix"
    )
    assert(!registered.connectionRef.includes("://"), "no plaintext url")
    console.log("connection", registered.id, registered.connectionRef)

    const listed = await database.listConnections(project.id)
    assert(
      listed.items.some((item) => item.id === registered.id),
      "list includes registered"
    )
    assert(
      listed.items.every((item) => !item.connectionRef.includes("://")),
      "list has no plaintext urls"
    )
    console.log("connections", listed.items.length)

    const fetched = await database.getConnection(registered.id)
    assert(fetched.id === registered.id, "get connection id")
    assert(!fetched.connectionRef.includes("://"), "get has no plaintext url")
    console.log("get ok")

    const resolved = await database.resolveConnectionUrl(registered.id)
    assert(resolved.connectionUrl === connectionUrl, "resolve returns url")
    console.log("resolve ok")

    await running.close()
    console.log("gateway restarted")
    running = await gw.start({ port: 8789 })

    const afterRestart = new DatabaseClient({ platformUrl: base, cookie })
    const persisted = await afterRestart.listConnections(project.id)
    assert(
      persisted.items.some(
        (item) =>
          item.id === registered.id &&
          item.connectionRef === registered.connectionRef
      ),
      "connection persists across restart"
    )
    const resolvedAfter = await afterRestart.resolveConnectionUrl(registered.id)
    assert(
      resolvedAfter.connectionUrl === connectionUrl,
      "vault stub survives restart"
    )
    console.log("persisted", persisted.items.length)

    console.log("ok")
  } finally {
    await running.close()
  }
}

void main()
