import { MoonIcon, SunIcon } from "@phosphor-icons/react"
import { Button } from "@workspace/ui/components/button"
import type { ReactElement } from "react"

import { useTheme } from "../shell/theme"

export function DocsThemeToggle(): ReactElement {
  const { theme, setTheme } = useTheme()
  const next = theme === "dark" ? "light" : "dark"

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-8 text-muted-foreground"
      aria-label={
        next === "dark" ? "Switch to dark theme" : "Switch to light theme"
      }
      onClick={() => setTheme(next)}
    >
      {theme === "dark" ? (
        <SunIcon className="size-4" />
      ) : (
        <MoonIcon className="size-4" />
      )}
    </Button>
  )
}
