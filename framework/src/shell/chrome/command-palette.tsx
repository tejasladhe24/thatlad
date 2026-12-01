import { useEffect, type ReactElement } from "react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@workspace/ui/components/command"

import {
  SHELL_EXTENSIONS_VIEW,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
} from "../builtins.ts"
import {
  useShellContext,
  useShellState,
  useSortedExtensions,
} from "../shell-context.tsx"

/** True when the event is ⌘K / Ctrl+K (case-insensitive). */
export function isCommandPaletteHotkey(
  event: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey">
): boolean {
  return (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k"
}

export function CommandPalette(): ReactElement {
  const { store } = useShellContext()
  const { commandPaletteOpen } = useShellState()
  const pages = useSortedExtensions().filter(
    (extension) => extension.views.page
  )

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!isCommandPaletteHotkey(event)) return
      event.preventDefault()
      store.toggleCommandPalette()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [store])

  function go(id: string) {
    store.setActiveViewId(id)
    store.setCommandPaletteOpen(false)
  }

  return (
    <CommandDialog
      open={commandPaletteOpen}
      onOpenChange={(open) => store.setCommandPaletteOpen(open)}
      title="Command palette"
      description="Jump to a shell view or extension"
    >
      <CommandInput placeholder="Go to…" />
      <CommandList>
        <CommandEmpty>No matches.</CommandEmpty>
        <CommandGroup heading="Shell">
          <CommandItem value="home" onSelect={() => go(SHELL_HOME_VIEW)}>
            Home
          </CommandItem>
          <CommandItem
            value="settings"
            onSelect={() => go(SHELL_SETTINGS_VIEW)}
          >
            Settings
          </CommandItem>
          <CommandItem
            value="extensions"
            onSelect={() => go(SHELL_EXTENSIONS_VIEW)}
          >
            Extensions
          </CommandItem>
        </CommandGroup>
        {pages.length > 0 ? (
          <CommandGroup heading="Extensions">
            {pages.map((extension) => (
              <CommandItem
                key={extension.id}
                value={`${extension.name} ${extension.id}`}
                onSelect={() => go(extension.id)}
              >
                {extension.name}
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
      </CommandList>
    </CommandDialog>
  )
}
