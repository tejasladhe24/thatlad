import {
  DotsThreeIcon,
  FunnelSimpleIcon,
  MagnifyingGlassIcon,
  SortAscendingIcon,
} from "@phosphor-icons/react"
import { useMemo, useState, type ReactElement } from "react"

import type { ProjectEnvironment } from "@thatlad/environments"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

import type { EnvironmentFilterState, EnvironmentSort } from "../types"
import {
  createDefaultEnvironmentFilters,
  ENVIRONMENT_SORT_OPTIONS,
  filterAndSortEnvironments,
  isEnvironmentFilterActive,
  uniqueBranches,
} from "../utils/filter-environments"

type EnvironmentsTableProps = {
  items: ProjectEnvironment[]
  onEdit: (environment: ProjectEnvironment) => void
  onBranchFrom: (environment: ProjectEnvironment) => void
  onDelete: (environment: ProjectEnvironment) => void
}

export function EnvironmentsTable({
  items,
  onEdit,
  onBranchFrom,
  onDelete,
}: EnvironmentsTableProps): ReactElement {
  const [filters, setFilters] = useState<EnvironmentFilterState>(
    createDefaultEnvironmentFilters
  )

  const branchOptions = useMemo(() => uniqueBranches(items), [items])

  const visible = useMemo(
    () => filterAndSortEnvironments(items, filters),
    [items, filters]
  )

  const filterActive = isEnvironmentFilterActive(filters)

  function patch(partial: Partial<EnvironmentFilterState>) {
    setFilters((current) => ({ ...current, ...partial }))
  }

  function toggleBranch(branch: string, checked: boolean) {
    patch({
      branches: checked
        ? [...filters.branches, branch]
        : filters.branches.filter((item) => item !== branch),
    })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <InputGroup className="w-full min-w-0 sm:max-w-sm">
          <InputGroupAddon align="inline-start">
            <MagnifyingGlassIcon className="size-3.5" aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            value={filters.query}
            onChange={(event) => patch({ query: event.target.value })}
            placeholder="Search name, slug, or branch…"
            aria-label="Search environments"
          />
        </InputGroup>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={`Sort: ${
                    ENVIRONMENT_SORT_OPTIONS.find(
                      (option) => option.value === filters.sort
                    )?.label ?? "Sort"
                  }`}
                />
              }
            >
              <SortAscendingIcon className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuRadioGroup
                value={filters.sort}
                onValueChange={(value) => {
                  if (isEnvironmentSort(value)) patch({ sort: value })
                }}
              >
                {ENVIRONMENT_SORT_OPTIONS.map((option) => (
                  <DropdownMenuRadioItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Filter environments"
                />
              }
            >
              <FunnelSimpleIcon className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Branch</DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="min-w-40 p-1">
                  {branchOptions.length === 0 ? (
                    <p className="px-2 py-1.5 text-xs text-muted-foreground">
                      No branches yet
                    </p>
                  ) : (
                    branchOptions.map((branch) => (
                      <DropdownMenuCheckboxItem
                        key={branch}
                        checked={filters.branches.includes(branch)}
                        onCheckedChange={(checked) => {
                          toggleBranch(branch, checked === true)
                        }}
                      >
                        <span className="font-mono text-xs">{branch}</span>
                      </DropdownMenuCheckboxItem>
                    ))
                  )}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              {filterActive ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      setFilters(createDefaultEnvironmentFilters())
                    }
                  >
                    Clear filters
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No matches</EmptyTitle>
            <EmptyDescription>
              No environments match the current search or filters.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead className="w-12 text-right"> </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {item.slug}
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {item.branch}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Actions for ${item.name}`}
                        />
                      }
                    >
                      <DotsThreeIcon className="size-4" weight="bold" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                      <DropdownMenuItem onClick={() => onBranchFrom(item)}>
                        Create Feature Branch
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onEdit(item)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => onDelete(item)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}

function isEnvironmentSort(value: string): value is EnvironmentSort {
  return (
    value === "name_asc" ||
    value === "name_desc" ||
    value === "branch_asc" ||
    value === "updated_desc"
  )
}
