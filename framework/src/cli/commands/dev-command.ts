import { spawn } from "node:child_process"
import path from "node:path"

import { ThatladConfigLoader } from "../../config/load-config"
import {
  DEFAULT_GATEWAY_PORT,
  DEFAULT_VITE_PORT,
} from "../../extensions/constants"
import { GatewayServer } from "../../gateway/gateway-server"
import type { ICliCommand, ICliWriter } from "../ports"
import { withTsxLoaderEnv } from "../with-tsx-loader-env"

export class DevCommand implements ICliCommand {
  readonly name = "dev"

  constructor(private readonly writer: ICliWriter) {}

  async run(args: string[]): Promise<number> {
    const cwd = path.resolve(args[0] ?? process.cwd())
    const loader = new ThatladConfigLoader()

    let platformUrl = `http://127.0.0.1:${DEFAULT_GATEWAY_PORT}`
    try {
      const config = await loader.loadFromDir(cwd)
      if (config.platformUrl) platformUrl = config.platformUrl
    } catch {
      this.writer.info("No thatlad.json found — using default platform URL.")
    }

    const gatewayPort = Number(
      new URL(platformUrl).port || DEFAULT_GATEWAY_PORT
    )
    const gateway = new GatewayServer()
    const running = await gateway.start({ port: gatewayPort })
    this.writer.info(
      `Gateway listening on http://${running.host}:${running.port}`
    )

    const vite = spawn(
      process.platform === "win32" ? "pnpm.cmd" : "pnpm",
      ["exec", "vite", "--port", String(DEFAULT_VITE_PORT)],
      {
        cwd,
        stdio: "inherit",
        env: {
          ...withTsxLoaderEnv(process.env),
          THATLAD_PLATFORM_URL: `http://${running.host}:${running.port}`,
        },
      }
    )

    const shutdown = async () => {
      vite.kill("SIGTERM")
      await running.close()
    }

    process.on("SIGINT", () => {
      void shutdown().finally(() => process.exit(0))
    })
    process.on("SIGTERM", () => {
      void shutdown().finally(() => process.exit(0))
    })

    return await new Promise<number>((resolve) => {
      vite.on("exit", (code) => {
        void running.close().finally(() => resolve(code ?? 0))
      })
    })
  }
}
