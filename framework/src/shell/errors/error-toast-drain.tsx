import { toast } from "@workspace/ui/components/toast"
import { useEffect, useMemo, useState, type ReactElement } from "react"

import type { ExtensionRegistry } from "../../extensions/types"
import { errorMessages } from "./contribution-point"
import {
  dequeueError,
  getErrorQueueVersion,
  peekErrorQueueLength,
  subscribeErrorQueue,
} from "./error-queue"
import {
  mergeErrorMessages,
  resolveErrorMessage,
} from "./resolve-error-message"

export type ErrorToastDrainProps = {
  /** App registry — read contributed maps without requiring ShellProvider. */
  registry: ExtensionRegistry
}

/**
 * Merges `errorMessages` contributions and drains `reportError` queue
 * into toasts, one entry per effect tick.
 */
export function ErrorToastDrain({
  registry,
}: ErrorToastDrainProps): ReactElement | null {
  const messages = useMemo(() => {
    const contributed = registry.contributions?.[errorMessages.id] ?? []
    return mergeErrorMessages(contributed as Record<string, string>[])
  }, [registry.contributions])

  const [version, setVersion] = useState(() => getErrorQueueVersion())

  useEffect(
    () => subscribeErrorQueue(() => setVersion(getErrorQueueVersion())),
    []
  )

  useEffect(() => {
    const item = dequeueError()
    if (!item) return
    toast.add({
      type: "error",
      title: resolveErrorMessage(item.error, item.fallback, messages),
    })
    if (peekErrorQueueLength() > 0) {
      setVersion((current) => current + 1)
    }
  }, [version, messages])

  return null
}
