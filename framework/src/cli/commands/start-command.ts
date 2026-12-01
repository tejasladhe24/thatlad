import { spawn } from "node:child_process"
import path from "node:path"

import { ThatladConfigLoader } from "../../config/load-config"
import { DEFAULT_GATEWAY_PORT } from "../../extensions/constants"
import { GatewayServer } from "../../gateway/gateway-server"
import type { ICliCommand, ICliWriter } from "../ports"
import { withTsxLoaderEnv } from "../with-tsx-loader-env"

export class StartCommand implements ICliCommand {
  readonly name = "start"

  constructor(private readonly writer: ICliWriter) {}

  async run(args: string[]): Promise<number> {
    const cwd = path.resolve(args[0] ?? process.cwd())
    const loader = new ThatladConfigLoader()

    let platformUrl = `http://127.0.0.1:${DEFAULT_GATEWAY_PORT}`
    try {
      const config = await loader.loadFromDir(cwd)
      if (config.platformUrl) platformUrl = config.platformUrl
    } catch {
      // defaults
    }

    const gatewayPort = Number(
      new URL(platformUrl).port || DEFAULT_GATEWAY_PORT
    )
    const gateway = new GatewayServer()
    const running = await gateway.start({ port: gatewayPort })
    this.writer.info(
      `Gateway listening on http://${running.host}:${running.port}`
    )

    const preview = spawn(
      process.platform === "win32" ? "pnpm.cmd" : "pnpm",
      ["exec", "vite", "preview", "--host", "127.0.0.1", "--port", "4173"],
      {
        cwd,
        stdio: "inherit",
        env: withTsxLoaderEnv(process.env),
      }
    )

    return await new Promise<number>((resolve) => {
      preview.on("exit", (code) => {
        void running.close().finally(() => resolve(code ?? 0))
      })
    })
  }
}
