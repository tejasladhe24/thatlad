import { z } from "zod"

export const extensionRightSheetMetaSchema = z.object({
  label: z.string().min(1).optional(),
  description: z.string().optional(),
  icon: z.string().min(1).optional(),
})

/** Identity / chrome metadata passed to `defineExtension` (lives in `module.ts`). */
export const extensionModuleMetaSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1),
  version: z.string().default("0.0.0"),
  description: z.string().optional(),
  order: z.number().int().optional(),
  icon: z.string().min(1).optional(),
  activitySection: z.enum(["primary", "secondary"]).default("primary"),
  rightSheet: extensionRightSheetMetaSchema.optional(),
})

export type ExtensionModuleMeta = z.infer<typeof extensionModuleMetaSchema>
export type ExtensionModuleMetaInput = z.input<typeof extensionModuleMetaSchema>
export type ExtensionRightSheetMeta = z.infer<
  typeof extensionRightSheetMetaSchema
>
