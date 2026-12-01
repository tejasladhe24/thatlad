import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http"
import type { AddressInfo } from "node:net"

import { createAuthModule } from "@thatlad/module-auth"
import {
  createAppAuthDb,
  createConsoleDb,
  loadPlatformEnv,
  requireDatabaseUrl,
} from "@thatlad/platform-db"

import { DEFAULT_GATEWAY_PORT } from "../extensions/constants"
import { PlatformRouter } from "./platform-router"

export interface GatewayServerOptions {
  port?: number
  host?: string
}

export interface RunningGateway {
  port: number
  host: string
  close: () => Promise<void>
}

function toWebRequest(req: IncomingMessage, body: Buffer): Request {
  const host = req.headers.host ?? "127.0.0.1"
  const url = new URL(req.url ?? "/", `http://${host}`)
  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === "string") headers.set(key, value)
    else if (Array.isArray(value)) headers.set(key, value.join(","))
  }
  const method = req.method ?? "GET"
  const init: RequestInit = { method, headers }
  if (method !== "GET" && method !== "HEAD") {
    init.body = new Uint8Array(body)
  }
  return new Request(url, init)
}

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

export class GatewayServer {
  async start(options: GatewayServerOptions = {}): Promise<RunningGateway> {
    const host = options.host ?? "127.0.0.1"
    const port = options.port ?? DEFAULT_GATEWAY_PORT

    loadPlatformEnv()
    const consoleDb = createConsoleDb(
      requireDatabaseUrl("CONSOLE_DATABASE_URL")
    )
    const appAuthDb = createAppAuthDb(
      requireDatabaseUrl("APP_AUTH_DATABASE_URL")
    )
    const auth = createAuthModule({ consoleDb, appAuthDb })
    const platformRouter = new PlatformRouter(auth.controller)

    const server = createServer((req, res) => {
      void this.dispatch(req, res, platformRouter)
    })

    await new Promise<void>((resolve, reject) => {
      server.listen(port, host, () => resolve())
      server.on("error", reject)
    })

    const address = server.address() as AddressInfo

    return {
      host,
      port: address.port,
      close: async () => {
        await new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()))
        })
        await Promise.all([
          consoleDb.$client.end({ timeout: 5 }),
          appAuthDb.$client.end({ timeout: 5 }),
        ])
      },
    }
  }

  private async dispatch(
    req: IncomingMessage,
    res: ServerResponse,
    platformRouter: PlatformRouter
  ): Promise<void> {
    try {
      const body = await readBody(req)
      const request = toWebRequest(req, body)
      const pathname = new URL(request.url).pathname

      if (pathname === "/api/health") {
        res.writeHead(200, {
          "content-type": "application/json",
          "access-control-allow-origin": "*",
        })
        res.end(JSON.stringify({ ok: true }))
        return
      }

      if (req.method === "OPTIONS") {
        res.writeHead(204, {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET,POST,PUT,DELETE,OPTIONS",
          "access-control-allow-headers": "content-type,authorization",
        })
        res.end()
        return
      }

      const response =
        (await platformRouter.handle(request, pathname)) ??
        Response.json({ error: "not_found" }, { status: 404 })

      const responseHeaders: Record<string, string> = {
        "access-control-allow-origin": "*",
      }
      response.headers.forEach((value, key) => {
        responseHeaders[key] = value
      })

      res.writeHead(response.status, responseHeaders)
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (error) {
      res.writeHead(500, {
        "content-type": "application/json",
        "access-control-allow-origin": "*",
      })
      res.end(
        JSON.stringify({
          error: error instanceof Error ? error.message : "internal_error",
        })
      )
    }
  }
}
