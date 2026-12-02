import { CheckIcon, PlusIcon } from "@phosphor-icons/react"
import { useMemo, useState, type ReactElement } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"

import { useConsoleHost } from "@/host"

export function OrganizationSwitcher(): ReactElement {
  const {
    organizationId,
    organizations,
    selectOrganization,
    openOrganizationPicker,
  } = useConsoleHost()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const selected =
    organizations.find((organization) => organization.id === organizationId) ??
    null

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return organizations
    return organizations.filter((organization) =>
      organization.name.toLowerCase().includes(needle)
    )
  }, [organizations, query])

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery("")
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 max-w-[14rem] gap-1 px-1.5 text-sm font-medium"
            aria-label="Switch Organization"
          />
        }
      >
        <span className="truncate">{selected?.name ?? "Organization"}</span>
      </PopoverTrigger>
      <PopoverContent align="center" className="w-64 gap-2 p-2">
        <InputGroup>
          <InputGroupInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search organizations…"
            aria-label="Search organizations"
            autoFocus
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label="Create or choose Organization"
              onClick={() => {
                setOpen(false)
                setQuery("")
                openOrganizationPicker()
              }}
            >
              <PlusIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <ul className="max-h-[200px] overflow-y-auto overscroll-contain">
          {filtered.length === 0 ? (
            <li className="px-2 py-3 text-center text-xs text-muted-foreground">
              No Organization found
            </li>
          ) : (
            filtered.map((organization) => {
              const active = organization.id === organizationId
              return (
                <li key={organization.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-none px-2 py-1.5 text-left text-xs outline-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground"
                    onClick={() => {
                      if (!active) selectOrganization(organization.id)
                      setOpen(false)
                      setQuery("")
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {organization.name}
                    </span>
                    {active ? (
                      <CheckIcon className="size-3.5 shrink-0" />
                    ) : null}
                  </button>
                </li>
              )
            })
          )}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
