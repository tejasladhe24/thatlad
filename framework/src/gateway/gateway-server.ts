import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http"
import type { AddressInfo } from "node:net"

import {
  createAuthModule,
  type IConsoleSessionResolver,
} from "@thatlad/module-auth"
import { createDatabaseModule } from "@thatlad/module-database"
import { createEnvironmentsModule } from "@thatlad/module-environments"
import { createVaultModule } from "@thatlad/module-vault"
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

const DEFAULT_CONSOLE_ORIGIN = "http://127.0.0.1:5173"

function requireEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env.local (or export the var).`
    )
  }
  return value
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

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed =
    origin === "http://127.0.0.1:5173" ||
    origin === "http://localhost:5173" ||
    origin === DEFAULT_CONSOLE_ORIGIN
      ? (origin ?? DEFAULT_CONSOLE_ORIGIN)
      : DEFAULT_CONSOLE_ORIGIN

  return {
    "access-control-allow-origin": allowed,
    "access-control-allow-credentials": "true",
    "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "access-control-allow-headers": "content-type,authorization,cookie",
    vary: "Origin",
  }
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
    const betterAuthSecret = requireEnv("BETTER_AUTH_SECRET")
    const betterAuthBaseURL =
      process.env.BETTER_AUTH_URL?.trim() || DEFAULT_CONSOLE_ORIGIN

    const auth = createAuthModule({
      consoleDb,
      appAuthDb,
      betterAuthSecret,
      betterAuthBaseURL,
      trustedOrigins: [
        betterAuthBaseURL,
        "http://127.0.0.1:5173",
        "http://localhost:5173",
      ],
    })
    const environments = createEnvironmentsModule({ consoleDb })
    const vault = createVaultModule({
      storePath:
        process.env.VAULT_STUB_PATH?.trim() || ".thatlad/vault-stub.json",
      masterKey: process.env.VAULT_MASTER_KEY?.trim() || betterAuthSecret,
      environmentValidator: environments.validator,
    })
    const database = createDatabaseModule({
      consoleDb,
      secretVault: vault.secretVault,
    })
    const platformRouter = new PlatformRouter(
      auth.controller,
      database.controller,
      vault.controller,
      environments.controller,
      auth.permissionGroupController,
      auth.consoleAuthz
    )

    const server = createServer((req, res) => {
      void this.dispatch(
        req,
        res,
        platformRouter,
        auth.sessionResolver,
        auth.authHandler
      )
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
    platformRouter: PlatformRouter,
    sessionResolver: IConsoleSessionResolver,
    authHandler: (request: Request) => Promise<Response>
  ): Promise<void> {
    const origin =
      typeof req.headers.origin === "string" ? req.headers.origin : null
    const cors = corsHeaders(origin)

    try {
      const body = await readBody(req)
      const request = toWebRequest(req, body)
      const pathname = new URL(request.url).pathname

      if (pathname === "/api/health") {
        res.writeHead(200, {
          "content-type": "application/json",
          ...cors,
        })
        res.end(JSON.stringify({ ok: true }))
        return
      }

      if (req.method === "OPTIONS") {
        res.writeHead(204, cors)
        res.end()
        return
      }

      if (pathname.startsWith("/api/auth")) {
        const response = await authHandler(request)
        await this.writeResponse(res, response, cors)
        return
      }

      if (pathname.startsWith("/api/platform")) {
        const session = await sessionResolver.resolve(request)
        if (!session) {
          res.writeHead(401, {
            "content-type": "application/json",
            ...cors,
          })
          res.end(JSON.stringify({ error: "unauthorized" }))
          return
        }

        const response =
          (await platformRouter.handle(request, pathname, session)) ??
          Response.json({ error: "not_found" }, { status: 404 })
        await this.writeResponse(res, response, cors)
        return
      }

      res.writeHead(404, {
        "content-type": "application/json",
        ...cors,
      })
      res.end(JSON.stringify({ error: "not_found" }))
    } catch (error) {
      if (!res.headersSent) {
        res.writeHead(500, {
          "content-type": "application/json",
          ...cors,
        })
        res.end(
          JSON.stringify({
            error: error instanceof Error ? error.message : "internal_error",
          })
        )
      } else {
        res.end()
      }
    }
  }

  private async writeResponse(
    res: ServerResponse,
    response: Response,
    cors: Record<string, string>
  ): Promise<void> {
    const responseHeaders: Record<string, string | string[]> = { ...cors }
    response.headers.forEach((value, key) => {
      const lower = key.toLowerCase()
      if (lower === "set-cookie") return
      if (
        lower === "access-control-allow-origin" ||
        lower === "access-control-allow-credentials"
      ) {
        return
      }
      responseHeaders[key] = value
    })

    const setCookies =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : []
    if (setCookies.length > 0) {
      responseHeaders["set-cookie"] = setCookies
    } else {
      const single = response.headers.get("set-cookie")
      if (single) responseHeaders["set-cookie"] = single
    }

    const body = Buffer.from(await response.arrayBuffer())
    res.writeHead(response.status, responseHeaders)
    res.end(body)
  }
}
