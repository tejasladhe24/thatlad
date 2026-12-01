import type { ICliWriter } from "./ports.ts"

export class StdCliWriter implements ICliWriter {
  info(message: string): void {
    console.log(message)
  }

  error(message: string): void {
    console.error(message)
  }
}
