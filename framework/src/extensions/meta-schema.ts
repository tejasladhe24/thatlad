import { z } from "zod"

export const extensionRightSheetMetaSchema = z.object({
  label: z.string().min(1).optional(),
  description: z.string().optional(),
  icon: z.string().min(1).optional(),
})

export const extensionMetaSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1),
  version: z.string().default("0.0.0"),
  description: z.string().optional(),
  order: z.number().int().optional(),
  icon: z.string().min(1).optional(),
  activitySection: z.enum(["primary", "secondary"]).default("primary"),
  rightSheet: extensionRightSheetMetaSchema.optional(),
  contributions: z
    .object({
      page: z.boolean().default(true),
      sidebar: z.boolean().default(true),
      rightSidebar: z.boolean().default(true),
      rightSheet: z.boolean().default(true),
      settings: z.boolean().default(false),
      topbar: z.boolean().default(true),
      status: z.boolean().default(true),
    })
    .default({
      page: true,
      sidebar: true,
      rightSidebar: true,
      rightSheet: true,
      settings: false,
      topbar: true,
      status: true,
    }),
})

export type ExtensionMeta = z.infer<typeof extensionMetaSchema>
export type ExtensionRightSheetMeta = z.infer<
  typeof extensionRightSheetMetaSchema
>
