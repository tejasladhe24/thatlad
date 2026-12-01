import type { ReactElement } from "react"

/**
 * Offscreen park marker. Page contributions park in-place inside MainCanvas;
 * this keeps the shell contract `data-slot="hidden"`.
 */
export function HiddenSlot(): ReactElement {
  return <div className="sr-only" data-slot="hidden" aria-hidden="true" />
}
