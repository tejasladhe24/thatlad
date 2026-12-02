import type { ReactElement } from "react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

export default function VaultPage(): ReactElement {
  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold tracking-tight">Vault</h1>
        <p className="text-sm text-muted-foreground">
          Project-grouped secret and config handles. Values stay masked after
          save.
        </p>
      </div>
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyTitle>Vault UI coming next</EmptyTitle>
          <EmptyDescription>
            Rail stub for ticket 22. Database registers BYO connections; Vault
            holds opaque refs — never plaintext secrets in the list.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
