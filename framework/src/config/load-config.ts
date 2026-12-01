import { readFile } from "node:fs/promises"
import path from "node:path"

import {
  THATLAD_CONFIG_FILENAME,
  thatladConfigSchema,
  type ThatladConfig,
} from "@thatlad/config"

export class ThatladConfigLoader {
  async loadFromDir(dir: string): Promise<ThatladConfig> {
    const filePath = path.join(dir, THATLAD_CONFIG_FILENAME)
    const raw = await readFile(filePath, "utf8")
    const json: unknown = JSON.parse(raw)
    return thatladConfigSchema.parse(json)
  }
}
