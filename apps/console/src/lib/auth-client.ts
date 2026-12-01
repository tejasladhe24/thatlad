import { createAuthClient } from "better-auth/react"

/** better-auth client — same-origin `/api/auth` via Vite proxy. */
export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : "http://127.0.0.1:5173",
})
