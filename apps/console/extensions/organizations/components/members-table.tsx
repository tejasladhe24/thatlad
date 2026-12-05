import {
  DotsThreeIcon,
  FunnelSimpleIcon,
  MagnifyingGlassIcon,
  PlusIcon,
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

import { MEMBER_SORT_OPTIONS, type MemberFilterState } from "../types"
import {
  createDefaultMemberFilters,
  filterAndSortMembers,
  isMemberFilterActive,
  isMemberSort,
} from "../utils/filter-members"
import { memberDisplayName, memberPrimaryLabel } from "../utils/member-display"

type MembersTableProps = {
  items: OrganizationMember[]
  canInvite: boolean
  busyMemberId: string | null
  onInvite: () => void
  onRoleChange: (member: OrganizationMember, role: OrgRole) => void
  onRemove: (member: OrganizationMember) => void
}

export function MembersTable({
  items,
  canInvite,
  busyMemberId,
  onInvite,
  onRoleChange,
  onRemove,
}: MembersTableProps): ReactElement {
  const [filters, setFilters] = useState<MemberFilterState>(
    createDefaultMemberFilters
  )

  const visible = useMemo(
    () => filterAndSortMembers(items, filters),
    [items, filters]
  )
  const filterActive = isMemberFilterActive(filters)
  const adminCount = useMemo(
    () => items.filter((member) => member.role === "admin").length,
    [items]
  )
  const soleMember = items.length === 1

  function canDemoteAdmin(member: OrganizationMember): boolean {
    if (member.role !== "admin") return true
    if (soleMember) return false
    return adminCount > 1
  }

  function canRemoveMember(member: OrganizationMember): boolean {
    if (soleMember) return false
    if (member.role === "admin" && adminCount <= 1) return false
    return true
  }

  function patch(partial: Partial<MemberFilterState>) {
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
            placeholder="Search members…"
            aria-label="Search members"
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
                    MEMBER_SORT_OPTIONS.find(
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
                  if (isMemberSort(value)) patch({ sort: value })
                }}
              >
                {MEMBER_SORT_OPTIONS.map((option) => (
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
              {filterActive ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setFilters(createDefaultMemberFilters())}
                  >
                    Clear filters
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>

          {canInvite ? (
            <Button type="button" size="sm" onClick={onInvite}>
              <PlusIcon data-icon="inline-start" />
              Invite
            </Button>
          ) : null}
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>
              {items.length === 0 ? "No members yet" : "No matches"}
            </EmptyTitle>
            <EmptyDescription>
              {items.length === 0
                ? "Invite someone to collaborate in this Organization."
                : "No members match the current search or filters."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((member) => {
              const displayName = memberDisplayName(member)
              const primary = memberPrimaryLabel(member)
              const email = member.email?.trim() || null
              const showEmail = Boolean(email && email !== primary)
              return (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-sm font-medium">
                        {primary}
                      </span>
                      {showEmail ? (
                        <span className="truncate text-[11px] text-muted-foreground">
                          {email}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{member.role}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(member.createdAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            disabled={busyMemberId === member.id}
                            aria-label={`Actions for ${displayName}`}
                          />
                        }
                      >
                        <DotsThreeIcon className="size-4" aria-hidden />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>
                            Change role
                          </DropdownMenuSubTrigger>
                          <DropdownMenuSubContent>
                            {ORG_ROLES.map((role) => {
                              const demoteBlocked =
                                role === "member" && !canDemoteAdmin(member)
                              return (
                                <DropdownMenuItem
                                  key={role}
                                  disabled={
                                    role === member.role || demoteBlocked
                                  }
                                  onClick={() => onRoleChange(member, role)}
                                >
                                  {role}
                                </DropdownMenuItem>
                              )
                            })}
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          disabled={!canRemoveMember(member)}
                          onClick={() => onRemove(member)}
                        >
                          Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
