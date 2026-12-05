import {
  FunnelSimpleIcon,
  MagnifyingGlassIcon,
  SortAscendingIcon,
} from "@phosphor-icons/react"
import { useMemo, useState, type ReactElement } from "react"

import {
  CONSOLE_PERMISSIONS,
  CONSOLE_PERMISSION_RESOURCE_DESCRIPTIONS,
  type ConsolePermissionResource,
} from "@thatlad/config"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Checkbox } from "@workspace/ui/components/checkbox"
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
import { Label } from "@workspace/ui/components/label"

import {
  PERMISSION_CATALOG_SORT_OPTIONS,
  type PermissionCatalogFilterState,
} from "../types"
import {
  createDefaultPermissionCatalogFilters,
  filterAndSortPermissionCatalog,
  isPermissionCatalogFilterActive,
  isPermissionCatalogSort,
  type PermissionCatalogItem,
} from "../utils/filter-permission-catalog"

function buildCatalogItems(): PermissionCatalogItem[] {
  const groups: Record<string, string[]> = {}
  for (const permission of CONSOLE_PERMISSIONS) {
    const [resource] = permission.split(".")
    const key = resource ?? "other"
    groups[key] ??= []
    groups[key].push(permission)
  }
  return Object.entries(groups).map(([resource, permissions]) => ({
    resource,
    description:
      CONSOLE_PERMISSION_RESOURCE_DESCRIPTIONS[
        resource as ConsolePermissionResource
      ] ?? "",
    permissions,
  }))
}

type PermissionGroupPermissionsPanelProps = {
  canManage: boolean
  selectedPermissions: string[]
  onTogglePermission: (permission: string, checked: boolean) => void
  onToggleResource: (permissions: string[], checked: boolean) => void
}

export function PermissionGroupPermissionsPanel({
  canManage,
  selectedPermissions,
  onTogglePermission,
  onToggleResource,
}: PermissionGroupPermissionsPanelProps): ReactElement {
  const catalog = useMemo(() => buildCatalogItems(), [])
  const [filters, setFilters] = useState<PermissionCatalogFilterState>(
    createDefaultPermissionCatalogFilters
  )

  const visible = useMemo(
    () =>
      filterAndSortPermissionCatalog(catalog, filters, selectedPermissions),
    [catalog, filters, selectedPermissions]
  )
  const filterActive = isPermissionCatalogFilterActive(filters)

  function patch(partial: Partial<PermissionCatalogFilterState>) {
    setFilters((current) => ({ ...current, ...partial }))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <InputGroup className="w-full min-w-0 sm:max-w-sm">
          <InputGroupAddon align="inline-start">
            <MagnifyingGlassIcon className="size-3.5" aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            value={filters.query}
            onChange={(event) => patch({ query: event.target.value })}
            placeholder="Search modules…"
            aria-label="Search permission modules"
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
                    PERMISSION_CATALOG_SORT_OPTIONS.find(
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
                  if (isPermissionCatalogSort(value)) patch({ sort: value })
                }}
              >
                {PERMISSION_CATALOG_SORT_OPTIONS.map((option) => (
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
                  aria-label="Filter permission modules"
                />
              }
            >
              <FunnelSimpleIcon className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuRadioGroup
                value={filters.selection}
                onValueChange={(value) => {
                  if (
                    value === "any" ||
                    value === "selected" ||
                    value === "unselected"
                  ) {
                    patch({ selection: value })
                  }
                }}
              >
                <DropdownMenuRadioItem value="any">
                  Any selection
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="selected">
                  Selected
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="unselected">
                  Unselected
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              {filterActive ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      setFilters(createDefaultPermissionCatalogFilters())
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
              No modules match the current search or filters.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((item) => {
            const selectedCount = item.permissions.filter((permission) =>
              selectedPermissions.includes(permission)
            ).length
            const allSelected = selectedCount === item.permissions.length
            const someSelected = selectedCount > 0 && !allSelected
            return (
              <Card key={item.resource} size="sm">
                <CardHeader>
                  <CardTitle className="tracking-wide uppercase">
                    {item.resource}
                  </CardTitle>
                  {item.description ? (
                    <CardDescription className="col-start-1">
                      {item.description}
                    </CardDescription>
                  ) : null}
                  <CardAction className="flex items-center gap-2">
                    <Label className="opacity-0 transition-opacity group-hover/card:opacity-100">
                      Select all
                    </Label>
                    <Checkbox
                      checked={allSelected}
                      indeterminate={someSelected}
                      disabled={!canManage}
                      onCheckedChange={(value) => {
                        onToggleResource(item.permissions, value === true)
                      }}
                      aria-label={`Select all ${item.resource} permissions`}
                    />
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-2">
                    {item.permissions.map((permission) => {
                      const checked = selectedPermissions.includes(permission)
                      return (
                        <li
                          key={permission}
                          className="flex items-center gap-2"
                        >
                          <Checkbox
                            checked={checked}
                            disabled={!canManage}
                            onCheckedChange={(value) => {
                              onTogglePermission(permission, value === true)
                            }}
                            aria-label={permission}
                          />
                          <span className="font-mono text-xs">
                            {permission}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
