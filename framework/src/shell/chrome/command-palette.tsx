import { useEffect, type ReactElement } from "react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@workspace/ui/components/command"

import type {
  CommandRunContext,
  ExtensionCommand,
} from "../../extensions/types"
import {
  SHELL_EXTENSIONS_VIEW,
  SHELL_HOME_VIEW,
  SHELL_SETTINGS_VIEW,
} from "../builtins"
import {
  useShellContext,
  useShellState,
  useSortedExtensions,
} from "../shell-context"

/** True when the event is ⌘K / Ctrl+K (case-insensitive). */
export function isCommandPaletteHotkey(
  event: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey">
): boolean {
  return (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k"
}

export function CommandPalette(): ReactElement {
  const { store } = useShellContext()
  const { commandPaletteOpen } = useShellState()
  const extensions = useSortedExtensions()
  const pages = extensions.filter((extension) => extension.views.page)
  const rightSheets = extensions.filter(
    (extension) => extension.views["right-sheet"]
  )
  const commands = extensions.flatMap((extension) => extension.commands ?? [])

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

  function openSheet(id: string) {
    store.openRightSheet(id)
    store.setCommandPaletteOpen(false)
  }

  function runCommand(command: ExtensionCommand) {
    const ctx: CommandRunContext = {
      navigate: (viewId) => store.setActiveViewId(viewId),
      openRightSheet: (extensionId) => store.openRightSheet(extensionId),
    }
    void Promise.resolve(command.run(ctx)).finally(() => {
      store.setCommandPaletteOpen(false)
    })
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
        {rightSheets.length > 0 ? (
          <CommandGroup heading="Right sheets">
            {rightSheets.map((extension) => {
              const label = extension.rightSheetMeta?.label ?? extension.name
              return (
                <CommandItem
                  key={extension.id}
                  value={`${label} ${extension.id}`}
                  onSelect={() => openSheet(extension.id)}
                >
                  {label}
                </CommandItem>
              )
            })}
          </CommandGroup>
        ) : null}
        {commands.length > 0 ? (
          <CommandGroup heading="Commands">
            {commands.map((command) => (
              <CommandItem
                key={command.id}
                value={`${command.label} ${command.id}`}
                onSelect={() => runCommand(command)}
              >
                {command.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
      </CommandList>
    </CommandDialog>
  )
}
