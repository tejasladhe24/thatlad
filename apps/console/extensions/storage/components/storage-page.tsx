import { MagnifyingGlassIcon, PlusIcon } from "@phosphor-icons/react"
import { useMemo, useState, type ReactElement } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { Input } from "@workspace/ui/components/input"

import { useConsoleHost } from "@/host"

import { listStubStores } from "../stub-stores"
import { filterStores } from "../utils/filter-stores"

import { CreateStorageDialog } from "./create-storage-dialog"
import { StorageTable } from "./storage-table"

export default function StoragePage(): ReactElement {
  const { organizationId } = useConsoleHost()
  const [query, setQuery] = useState("")
  const [createOpen, setCreateOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)

  const stores = useMemo(() => {
    void revision
    return listStubStores(organizationId)
  }, [organizationId, revision])

  const filtered = useMemo(() => filterStores(stores, query), [stores, query])

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Storage</h1>
          <p className="text-sm text-muted-foreground">
            Object stores for Projects in this Organization. Coming soon.
          </p>
        </div>
        <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
          <PlusIcon data-icon="inline-start" />
          Create Storage
        </Button>
      </div>

      <div className="relative min-w-0 sm:max-w-xs">
        <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search provider or store…"
          className="pl-8"
          aria-label="Search provider or store"
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {stores.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No storage yet</EmptyTitle>
            <EmptyDescription>
              Create a store to attach to Projects in this Organization.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
              <PlusIcon data-icon="inline-start" />
              Create Storage
            </Button>
          </EmptyContent>
        </Empty>
      ) : filtered.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No matches</EmptyTitle>
            <EmptyDescription>
              No stores match the current search.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <StorageTable items={filtered} />
      )}

      <CreateStorageDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        organizationId={organizationId}
        onCreated={() => {
          setError(null)
          setRevision((value) => value + 1)
        }}
        onError={(message) => setError(message)}
      />
    </div>
  )
}
