import {
  thatladConfigInputSchema,
  thatladConfigSchema,
  type ThatladConfig,
  type ThatladConfigInput,
} from "./schema.ts"

export function parseThatladConfig(input: unknown): ThatladConfig {
  return thatladConfigSchema.parse(input)
}

export function parseThatladConfigInput(input: unknown): ThatladConfigInput {
  return thatladConfigInputSchema.parse(input)
}
