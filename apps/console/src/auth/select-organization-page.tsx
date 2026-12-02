import { useMemo, useState, type ReactElement } from "react"

import type { Organization } from "@thatlad/framework/client"
import { Button } from "@workspace/ui/components/button"
import {
  InputGroup,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { Separator } from "@workspace/ui/components/separator"

export function SelectOrganizationPage({
  organizations,
  onSelect,
  onCreate,
  onCancel,
}: {
  organizations: Organization[]
  onSelect: (organizationId: string) => void
  onCreate: () => void
  onCancel?: () => void
}): ReactElement {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return organizations
    return organizations.filter((organization) =>
      organization.name.toLowerCase().includes(needle)
    )
  }, [organizations, query])

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-sm flex-col gap-4">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold tracking-tight">
            Select an Organization
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose an Organization, or create a new one.
          </p>
        </div>
        <InputGroup>
          <InputGroupInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search organizations…"
            aria-label="Search organizations"
            autoFocus
          />
        </InputGroup>
        <ul className="flex max-h-[200px] flex-col gap-2 overflow-y-auto overscroll-contain">
          {filtered.length === 0 ? (
            <li className="px-2 py-3 text-center text-xs text-muted-foreground">
              No Organization found
            </li>
          ) : (
            filtered.map((organization) => (
              <li key={organization.id}>
                <Button
                  type="button"
                  variant="outline"
                  className="h-auto w-full justify-start px-3 py-2"
                  onClick={() => onSelect(organization.id)}
                >
                  <span className="truncate text-sm font-medium">
                    {organization.name}
                  </span>
                </Button>
              </li>
            ))
          )}
        </ul>
        <Separator className="my-4" />
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" onClick={onCreate}>
            Create Organization
          </Button>
          {onCancel ? (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
