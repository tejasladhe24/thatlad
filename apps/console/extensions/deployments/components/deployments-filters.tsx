import { FunnelSimpleIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"
import { useState, type ReactElement } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"

import type {
  DeploymentListStatus,
  DeploymentsFilterState,
  StatusSelection,
} from "../types"
import { toggleSelection } from "../utils/filter-deployments"

import { CreatedFilterControl } from "./created-filter-control"
import { FilterSearchList } from "./filter-search-list"

const STATUS_OPTIONS: { value: DeploymentListStatus; label: string }[] = [
  { value: "ready", label: "Ready" },
  { value: "error", label: "Error" },
  { value: "building", label: "Building" },
  { value: "queued", label: "Queued" },
  { value: "canceled", label: "Canceled" },
]

type DeploymentsFiltersProps = {
  filters: DeploymentsFilterState
  onFiltersChange: (next: DeploymentsFilterState) => void
  authors: string[]
  /** Earliest Project createdAt in the active Organization. */
  projectCreatedAtMin: Date
}

export function DeploymentsFilters({
  filters,
  onFiltersChange,
  authors,
  projectCreatedAtMin,
}: DeploymentsFiltersProps): ReactElement {
  const [authorQuery, setAuthorQuery] = useState("")

  function patch(partial: Partial<DeploymentsFilterState>) {
    onFiltersChange({ ...filters, ...partial })
  }

  function toggleStatus(status: DeploymentListStatus, checked: boolean) {
    patch({
      statuses: toggleSelection(
        filters.statuses,
        status,
        checked
      ) as StatusSelection,
    })
  }

  return (
    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
      <div className="flex flex-row gap-2 w-full">
        <InputGroup className="min-w-0 flex-1 sm:max-w-lg">
          <InputGroupAddon align="inline-start">
            <MagnifyingGlassIcon className="size-3.5" aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            value={filters.branchQuery}
            onChange={(event) => patch({ branchQuery: event.target.value })}
            placeholder="Search by branch…"
            aria-label="Search deployments by branch name"
          />
        </InputGroup>
      </div>

      <div className="flex flex-row gap-2">
        <CreatedFilterControl
          createdPreset={filters.createdPreset}
          customRange={filters.customRange}
          minDate={projectCreatedAtMin}
          onChange={(next) => patch(next)}
        />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Filter deployments"
              />
            }
          >
            <FunnelSimpleIcon className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Status</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-40 p-1">
                {STATUS_OPTIONS.map((option) => (
                  <DropdownMenuCheckboxItem
                    key={option.value}
                    checked={filters.statuses.includes(option.value)}
                    onCheckedChange={(checked) => {
                      toggleStatus(option.value, checked === true)
                    }}
                  >
                    {option.label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Author</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="p-0">
                <FilterSearchList
                  options={authors}
                  selected={filters.authors}
                  query={authorQuery}
                  onQueryChange={setAuthorQuery}
                  onSelectedChange={(next) => patch({ authors: next })}
                  searchLabel="Search authors"
                  emptyLabel="No authors found"
                />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
