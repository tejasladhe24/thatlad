import {
  FunnelSimpleIcon,
  MagnifyingGlassIcon,
  SortAscendingIcon,
} from "@phosphor-icons/react"
import { useMemo, useState, type ReactElement } from "react"

import { ORG_ROLES, type OrgRole } from "@thatlad/config"
import type { OrganizationMember } from "@thatlad/framework/client"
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

import {
  PERMISSION_GROUP_MEMBER_SORT_OPTIONS,
  type PermissionGroupMemberFilterState,
} from "../types"
import {
  createDefaultPermissionGroupMemberFilters,
  filterAndSortPermissionGroupMembers,
  isPermissionGroupMemberFilterActive,
  isPermissionGroupMemberSort,
} from "../utils/filter-permission-group-members"

type PermissionGroupMembersPanelProps = {
  members: OrganizationMember[]
  assignedIds: string[]
  canManage: boolean
  busyMemberId: string | null
  onToggleMember: (consoleUserId: string, assigned: boolean) => void
}

export function PermissionGroupMembersPanel({
  members,
  assignedIds,
  canManage,
  busyMemberId,
  onToggleMember,
}: PermissionGroupMembersPanelProps): ReactElement {
  const [filters, setFilters] = useState<PermissionGroupMemberFilterState>(
    createDefaultPermissionGroupMemberFilters
  )
  const assignedSet = useMemo(() => new Set(assignedIds), [assignedIds])

  const visible = useMemo(
    () => filterAndSortPermissionGroupMembers(members, filters, assignedSet),
    [assignedSet, filters, members]
  )
  const filterActive = isPermissionGroupMemberFilterActive(filters)

  function patch(partial: Partial<PermissionGroupMemberFilterState>) {
    setFilters((current) => ({ ...current, ...partial }))
  }

  function toggleRole(role: OrgRole, checked: boolean) {
    patch({
      roles: checked
        ? [...filters.roles, role]
        : filters.roles.filter((item) => item !== role),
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
            placeholder="Search by name or email…"
            aria-label="Search members by name or email"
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
                    PERMISSION_GROUP_MEMBER_SORT_OPTIONS.find(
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
                  if (isPermissionGroupMemberSort(value)) patch({ sort: value })
                }}
              >
                {PERMISSION_GROUP_MEMBER_SORT_OPTIONS.map((option) => (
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
                  aria-label="Filter members"
                />
              }
            >
              <FunnelSimpleIcon className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Role</DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="min-w-36 p-1">
                  {ORG_ROLES.map((role) => (
                    <DropdownMenuCheckboxItem
                      key={role}
                      checked={filters.roles.includes(role)}
                      onCheckedChange={(checked) => {
                        toggleRole(role, checked === true)
                      }}
                    >
                      {role}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup
                value={filters.assignment}
                onValueChange={(value) => {
                  if (
                    value === "any" ||
                    value === "assigned" ||
                    value === "unassigned"
                  ) {
                    patch({ assignment: value })
                  }
                }}
              >
                <DropdownMenuRadioItem value="any">
                  Any assignment
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="assigned">
                  Assigned
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="unassigned">
                  Unassigned
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              {filterActive ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      setFilters(createDefaultPermissionGroupMemberFilters())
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

      {members.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No members yet</EmptyTitle>
            <EmptyDescription>
              Invite members to this Organization before assigning them here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : visible.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No matches</EmptyTitle>
            <EmptyDescription>
              No members match the current search or filters.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="w-28">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((member) => {
              const assigned = assignedSet.has(member.consoleUserId)
              const name = member.name?.trim() || "—"
              const email = member.email?.trim() || "—"
              return (
                <TableRow key={member.id}>
                  <TableCell className="max-w-48 truncate font-medium">
                    {name}
                  </TableCell>
                  <TableCell className="max-w-56 truncate text-muted-foreground">
                    {email}
                  </TableCell>
                  <TableCell className="capitalize">{member.role}</TableCell>
                  <TableCell>
                    {canManage ? (
                      <Button
                        type="button"
                        size="sm"
                        variant={assigned ? "destructive" : "default"}
                        disabled={busyMemberId === member.consoleUserId}
                        onClick={() => {
                          onToggleMember(member.consoleUserId, assigned)
                        }}
                      >
                        {assigned ? "Remove" : "Add"}
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {assigned ? "Assigned" : "—"}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
