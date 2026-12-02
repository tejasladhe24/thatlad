/** Overlay host for `views["right-sheet"]` via `activeRightSheetId` — not the docked right sidebar. */
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import type { ReactElement } from "react"

import {
  useShellContext,
  useShellState,
  useSortedExtensions,
} from "../shell-context"

export function RightSheetSlot(): ReactElement | null {
  const { store } = useShellContext()
  const { activeRightSheetId } = useShellState()
  const extension = useSortedExtensions().find(
    (item) => item.id === activeRightSheetId
  )
  const SheetView = extension?.views["right-sheet"]
  const open = Boolean(extension && SheetView)

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) store.closeRightSheet()
      }}
    >
      <SheetContent
        side="right"
        data-slot="right-sheet"
        className="w-full sm:max-w-md"
      >
        {extension && SheetView ? (
          <>
            <SheetHeader>
              <SheetTitle>
                {extension.rightSheetMeta?.label ?? extension.name}
              </SheetTitle>
              {extension.rightSheetMeta?.description ||
              extension.description ? (
                <SheetDescription>
                  {extension.rightSheetMeta?.description ??
                    extension.description}
                </SheetDescription>
              ) : null}
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-auto px-4 pb-4">
              <SheetView extensionId={extension.id} />
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
