import { SHELL_HOME_VIEW } from "./builtins.ts"
import type { IShellStore, ShellState } from "./ports.ts"

export interface ShellStoreOptions {
  initialActiveViewId?: string | null
}

export class ShellStore implements IShellStore {
  private state: ShellState
  private readonly listeners = new Set<() => void>()

  constructor(options: ShellStoreOptions = {}) {
    this.state = {
      activeViewId: options.initialActiveViewId ?? SHELL_HOME_VIEW,
      sidebarOpen: true,
      rightSidebarOpen: true,
      activeRightSheetId: null,
      commandPaletteOpen: false,
    }
  }

  getSnapshot(): ShellState {
    return this.state
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  setActiveViewId(id: string): void {
    this.patch({ activeViewId: id })
  }

  toggleSidebar(): void {
    this.patch({ sidebarOpen: !this.state.sidebarOpen })
  }

  setSidebarOpen(open: boolean): void {
    this.patch({ sidebarOpen: open })
  }

  toggleRightSidebar(): void {
    this.patch({ rightSidebarOpen: !this.state.rightSidebarOpen })
  }

  setRightSidebarOpen(open: boolean): void {
    this.patch({ rightSidebarOpen: open })
  }

  openRightSheet(extensionId: string): void {
    this.patch({ activeRightSheetId: extensionId })
  }

  closeRightSheet(): void {
    this.patch({ activeRightSheetId: null })
  }

  setCommandPaletteOpen(open: boolean): void {
    this.patch({ commandPaletteOpen: open })
  }

  toggleCommandPalette(): void {
    this.patch({ commandPaletteOpen: !this.state.commandPaletteOpen })
  }

  private patch(partial: Partial<ShellState>): void {
    this.state = { ...this.state, ...partial }
    for (const listener of this.listeners) listener()
  }
}
