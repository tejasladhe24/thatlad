import {
  DotsThreeIcon,
  FunnelSimpleIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  SortAscendingIcon,
} from "@phosphor-icons/react"
import { useMemo, useState, type ReactElement } from "react"

import type { PermissionGroup } from "@thatlad/framework/client"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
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

import {
  PERMISSION_GROUP_SORT_OPTIONS,
  type PermissionGroupFilterState,
} from "../types"
import {
  createDefaultPermissionGroupFilters,
  filterAndSortPermissionGroups,
  isPermissionGroupFilterActive,
  isPermissionGroupSort,
} from "../utils/filter-permission-groups"

type PermissionGroupsTableProps = {
  items: PermissionGroup[]
  canManage: boolean
  busyGroupId: string | null
  onCreate: () => void
  onEdit: (group: PermissionGroup) => void
  onDelete: (group: PermissionGroup) => void
}

export function PermissionGroupsTable({
  items,
  canManage,
  busyGroupId,
  onCreate,
  onEdit,
  onDelete,
}: PermissionGroupsTableProps): ReactElement {
  const [filters, setFilters] = useState<PermissionGroupFilterState>(
    createDefaultPermissionGroupFilters
  )

  const visible = useMemo(
    () => filterAndSortPermissionGroups(items, filters),
    [items, filters]
  )
  const filterActive = isPermissionGroupFilterActive(filters)

  function patch(partial: Partial<PermissionGroupFilterState>) {
    setFilters((current) => ({ ...current, ...partial }))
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
            placeholder="Search groups…"
            aria-label="Search permission groups"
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
                    PERMISSION_GROUP_SORT_OPTIONS.find(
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
                  if (isPermissionGroupSort(value)) patch({ sort: value })
                }}
              >
                {PERMISSION_GROUP_SORT_OPTIONS.map((option) => (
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
                  aria-label="Filter permission groups"
                />
              }
            >
              <FunnelSimpleIcon className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuRadioGroup
                value={filters.hasMembers}
                onValueChange={(value) => {
                  if (value === "any" || value === "yes" || value === "no") {
                    patch({ hasMembers: value })
                  }
                }}
              >
                <DropdownMenuRadioItem value="any">
                  Any members
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="yes">
                  Has members
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="no">
                  No members
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              {filterActive ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      setFilters(createDefaultPermissionGroupFilters())
                    }
                  >
                    Clear filters
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>

          {canManage ? (
            <Button type="button" size="sm" onClick={onCreate}>
              <PlusIcon data-icon="inline-start" />
              Create group
            </Button>
          ) : null}
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>
              {items.length === 0 ? "No permission groups yet" : "No matches"}
            </EmptyTitle>
            <EmptyDescription>
              {items.length === 0
                ? "Create a group to grant write access beyond the default member role."
                : "No groups match the current search or filters."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Permissions</TableHead>
              <TableHead>Members</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((group) => (
              <TableRow key={group.id}>
                <TableCell className="font-medium">{group.name}</TableCell>
                <TableCell className="max-w-56 truncate text-muted-foreground">
                  {group.description || "—"}
                </TableCell>
                <TableCell>{group.permissions.length}</TableCell>
                <TableCell>{group.memberIds.length}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={busyGroupId === group.id}
                          aria-label={`Actions for ${group.name}`}
                        />
                      }
                    >
                      <DotsThreeIcon className="size-4" aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={() => onEdit(group)}>
                        Edit
                      </DropdownMenuItem>
                      {canManage ? (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => onDelete(group)}
                          >
                            Delete
                          </DropdownMenuItem>
                        </>
                      ) : null}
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
