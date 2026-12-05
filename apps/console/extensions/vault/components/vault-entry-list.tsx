import {
  ArrowUpRightIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  SortAscendingIcon,
} from "@phosphor-icons/react"
import { useMemo, useState, type ReactElement } from "react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  Empty,
  EmptyContent,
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

import type { ProjectEnvironment } from "@thatlad/environments"

import type { VaultEntry, VaultProjectGroup, VaultSort } from "../types"
import { BACKEND_LABEL, isReadyBackend } from "../utils/backend-labels"
import { filterAndSortEntries, SORT_OPTIONS } from "../utils/filter-entries"
import {
  environmentLabel,
  formatVaultUpdatedAt,
  formatVaultValueMask,
} from "../utils/format"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"

type VaultEntryListProps = {
  groups: VaultProjectGroup[]
  environmentsById: Map<string, ProjectEnvironment>
  canWrite: boolean
  onCreateVault: (projectId: string) => void
  onMigrateVault: (projectId: string) => void
  onAddEntry: (projectId: string) => void
  onEdit: (entry: VaultEntry) => void
}

export function VaultEntryList({
  groups,
  environmentsById,
  canWrite,
  onCreateVault,
  onMigrateVault,
  onAddEntry,
  onEdit,
}: VaultEntryListProps): ReactElement {
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <VaultProjectTable
          key={group.projectId}
          group={group}
          environmentsById={environmentsById}
          canWrite={canWrite}
          onCreateVault={onCreateVault}
          onMigrateVault={onMigrateVault}
          onAddEntry={onAddEntry}
          onEdit={onEdit}
        />
      ))}
    </div>
  )
}

type VaultProjectTableProps = {
  group: VaultProjectGroup
  environmentsById: Map<string, ProjectEnvironment>
  canWrite: boolean
  onCreateVault: (projectId: string) => void
  onMigrateVault: (projectId: string) => void
  onAddEntry: (projectId: string) => void
  onEdit: (entry: VaultEntry) => void
}

function VaultProjectTable({
  group,
  environmentsById,
  canWrite,
  onCreateVault,
  onMigrateVault,
  onAddEntry,
  onEdit,
}: VaultProjectTableProps): ReactElement {
  const [nameQuery, setNameQuery] = useState("")
  const [sort, setSort] = useState<VaultSort>("updated_desc")

  const visibleEntries = useMemo(
    () => filterAndSortEntries(group.entries, nameQuery, sort),
    [group.entries, nameQuery, sort]
  )

  const canAddEntry =
    canWrite && group.vault !== null && isReadyBackend(group.vault.backendId)
  const searchActive = nameQuery.trim().length > 0

  return (
    <section className="flex flex-col gap-3 border-b border-border pb-6 last:border-b-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-medium tracking-tight">
          {group.projectName}
        </h2>
        {group.vault ? (
          <Badge variant="outline">
            {BACKEND_LABEL[group.vault.backendId]}
          </Badge>
        ) : (
          <Badge variant="secondary">No vault</Badge>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <InputGroup className="w-full min-w-0 sm:max-w-sm">
          <InputGroupAddon align="inline-start">
            <MagnifyingGlassIcon className="size-3.5" aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            value={nameQuery}
            onChange={(event) => setNameQuery(event.target.value)}
            placeholder="Search by name…"
            aria-label={`Search ${group.projectName} vault entries`}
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
                  aria-label={`Sort: ${SORT_OPTIONS.find((option) => option.value === sort)?.label ?? "Sort"}`}
                />
              }
            >
              <SortAscendingIcon className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuRadioGroup
                value={sort}
                onValueChange={(value) => {
                  if (
                    value === "updated_desc" ||
                    value === "updated_asc" ||
                    value === "name_asc"
                  ) {
                    setSort(value)
                  }
                }}
              >
                {SORT_OPTIONS.map((option) => (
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
          {!group.vault && canWrite ? (
            <Button
              type="button"
              size="sm"
              onClick={() => onCreateVault(group.projectId)}
            >
              Create vault
            </Button>
          ) : group.vault && canWrite ? (
            <>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      size="icon-sm"
                      onClick={() => onAddEntry(group.projectId)}
                      disabled={!canAddEntry}
                    />
                  }
                >
                  <PlusIcon className="size-3.5" aria-hidden />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add entry</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => onMigrateVault(group.projectId)}
                    />
                  }
                >
                  <ArrowUpRightIcon className="size-3.5" aria-hidden />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Migrate vault</p>
                </TooltipContent>
              </Tooltip>
            </>
          ) : null}
        </div>
      </div>

      {!group.vault ? (
        <Empty className="border border-dashed border-border py-6">
          <EmptyHeader>
            <EmptyTitle>No vault yet</EmptyTitle>
            <EmptyDescription>
              {canWrite
                ? "Create a vault to start adding secrets."
                : "No vault has been created for this project yet."}
            </EmptyDescription>
          </EmptyHeader>
          {canWrite ? (
            <EmptyContent>
              <Button
                type="button"
                size="sm"
                onClick={() => onCreateVault(group.projectId)}
              >
                Create vault
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : visibleEntries.length === 0 ? (
        <Empty className="border border-dashed border-border py-6">
          <EmptyHeader>
            <EmptyTitle>
              {searchActive ? "No matches" : "No secrets yet"}
            </EmptyTitle>
            <EmptyDescription>
              {searchActive
                ? "No vault entries match this search."
                : canAddEntry
                  ? "Add a secret for this project."
                  : "This provider isn’t available yet — switch to File to store secrets."}
            </EmptyDescription>
          </EmptyHeader>
          {!searchActive && canAddEntry ? (
            <EmptyContent>
              <Button
                type="button"
                size="sm"
                onClick={() => onAddEntry(group.projectId)}
              >
                Add entry
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Environments</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="w-[1%] text-right"> </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleEntries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="font-medium">{entry.name}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {entry.environments.map((env) => (
                      <Badge key={env} variant="outline">
                        {environmentLabel(env, environmentsById)}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="font-mono text-muted-foreground">
                  {formatVaultValueMask(entry.valueSuffix)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatVaultUpdatedAt(entry.updatedAt)}
                </TableCell>
                <TableCell className="text-right">
                  {canWrite ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(entry)}
                    >
                      Edit
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  )
}
