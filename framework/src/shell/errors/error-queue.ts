export type ReportedError = {
  error: unknown
  fallback: string
}

type Listener = () => void

const queue: ReportedError[] = []
const listeners = new Set<Listener>()
let version = 0

/**
 * Enqueue an API / mutation / load failure for the shell toast drain.
 * Does not call toast directly — `ErrorToastDrain` emits one-by-one.
 */
export function reportError(
  error: unknown,
  fallback = "Something went wrong. Try again."
): void {
  queue.push({ error, fallback })
  version += 1
  for (const listener of listeners) {
    listener()
  }
}

export function subscribeErrorQueue(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getErrorQueueVersion(): number {
  return version
}

export function dequeueError(): ReportedError | undefined {
  return queue.shift()
}

export function peekErrorQueueLength(): number {
  return queue.length
}
