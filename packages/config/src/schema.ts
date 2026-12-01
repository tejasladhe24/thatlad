import { z } from "zod"

import { MODULE_IDS } from "./constants.ts"

export const thatladConfigSchema = z.object({
  $schema: z.string().optional(),
  projectId: z.string().min(1),
  name: z.string().min(1),
  organizationId: z.string().min(1).optional(),
  platformUrl: z.string().url().optional(),
  modules: z
    .array(z.enum(MODULE_IDS))
    .default([])
    .describe("Enabled platform modules for this project"),
  extensionsDir: z.string().default("./extensions"),
})

export type ThatladConfig = z.infer<typeof thatladConfigSchema>

export const thatladConfigInputSchema = thatladConfigSchema.partial({
  modules: true,
  extensionsDir: true,
})

export type ThatladConfigInput = z.infer<typeof thatladConfigInputSchema>
