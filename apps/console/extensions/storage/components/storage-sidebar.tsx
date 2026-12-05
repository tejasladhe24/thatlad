import type { ReactElement } from "react"

export default function StorageSidebar(_props: {
  extensionId: string
}): ReactElement {
  return (
    <div className="flex flex-col gap-2 px-1">
      <p className="text-[11px] text-muted-foreground">
        Storage for your Projects. Coming soon.
      </p>
    </div>
  )
}
