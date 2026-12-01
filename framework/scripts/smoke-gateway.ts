import { GatewayServer } from "../src/gateway/gateway-server.ts"

async function main() {
  const gw = new GatewayServer()
  const running = await gw.start({ port: 8787 })
  console.log("gateway up", running.port)

  const createOrg = await fetch(
    "http://127.0.0.1:8787/api/platform/organizations",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "ClientA",
        ownerConsoleUserId: "user_console_demo",
      }),
    }
  )
  const org = (await createOrg.json()) as { id: string }
  console.log("org", createOrg.status, org)

  const createProj = await fetch(
    `http://127.0.0.1:8787/api/platform/organizations/${org.id}/projects`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "model-router", modules: ["auth"] }),
    }
  )
  const proj = await createProj.json()
  console.log("proj", createProj.status, proj)

  await running.close()
  console.log("ok")
}

void main()
