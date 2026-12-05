import { MagnifyingGlassIcon } from "@phosphor-icons/react"
import type { ReactElement } from "react"

import { DropdownMenuCheckboxItem } from "@workspace/ui/components/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"

import {
  filterSearchOptions,
  toggleSelection,
} from "../utils/filter-deployments"

type FilterSearchListProps = {
  options: string[]
  selected: string[]
  query: string
  onQueryChange: (value: string) => void
  onSelectedChange: (value: string[]) => void
  searchLabel: string
  emptyLabel: string
}

export function FilterSearchList({
  options,
  selected,
  query,
  onQueryChange,
  onSelectedChange,
  searchLabel,
  emptyLabel,
}: FilterSearchListProps): ReactElement {
  const visible = filterSearchOptions(options, query)

  return (
    <div className="flex w-56 flex-col gap-1 p-1">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <MagnifyingGlassIcon className="size-3.5" aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search…"
          aria-label={searchLabel}
          onKeyDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        />
      </InputGroup>

      {visible.length === 0 ? (
        <p className="px-2 py-2 text-xs text-muted-foreground">{emptyLabel}</p>
      ) : (
        visible.map((option) => (
          <DropdownMenuCheckboxItem
            key={option}
            checked={selected.includes(option)}
            onCheckedChange={(checked) => {
              onSelectedChange(
                toggleSelection(selected, option, checked === true)
              )
            }}
          >
            <span className="truncate">{option}</span>
          </DropdownMenuCheckboxItem>
        ))
      )}
    </div>
  )
}
