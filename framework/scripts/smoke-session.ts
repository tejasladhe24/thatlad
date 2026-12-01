/** Shared sign-up helper for gateway smokes — returns Cookie header value. */

const CONSOLE_ORIGIN = "http://127.0.0.1:5173"

export async function signUpConsoleUser(
  baseUrl: string,
  input: { email: string; password: string; name: string }
): Promise<{ cookie: string; userId: string }> {
  const response = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: CONSOLE_ORIGIN,
    },
    body: JSON.stringify(input),
  })

  const body = (await response.json()) as {
    user?: { id?: string }
    error?: { message?: string } | string
  }

  if (!response.ok) {
    const message =
      typeof body.error === "string"
        ? body.error
        : (body.error?.message ?? `sign-up failed: ${response.status}`)
    throw new Error(message)
  }

  const setCookies =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : []
  const cookie =
    setCookies.length > 0
      ? setCookies.map((entry) => entry.split(";")[0]).join("; ")
      : (response.headers.get("set-cookie")?.split(";")[0] ?? "")

  if (!cookie) {
    throw new Error("sign-up succeeded but no Set-Cookie returned")
  }

  const userId = body.user?.id
  if (!userId) {
    throw new Error("sign-up succeeded but no user id returned")
  }

  return { cookie, userId }
}
