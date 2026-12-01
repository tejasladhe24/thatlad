export interface ShellState {
  activeViewId: string | null
  sidebarOpen: boolean
  rightSidebarOpen: boolean
  activeRightSheetId: string | null
  commandPaletteOpen: boolean
}

export interface IShellStore {
  getSnapshot(): ShellState
  subscribe(listener: () => void): () => void
  setActiveViewId(id: string): void
  toggleSidebar(): void
  setSidebarOpen(open: boolean): void
  toggleRightSidebar(): void
  setRightSidebarOpen(open: boolean): void
  openRightSheet(extensionId: string): void
  closeRightSheet(): void
  setCommandPaletteOpen(open: boolean): void
  toggleCommandPalette(): void
}
