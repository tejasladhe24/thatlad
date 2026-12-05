import type { ReactElement } from "react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

import type { StorageStore, StorageStoreStatus } from "../types"
import { formatStoreCreatedAt } from "../utils/format"
import { storageProviderLabel } from "../utils/provider-labels"

const STATUS_LABEL: Record<StorageStoreStatus, string> = {
  ready: "Ready",
  pending: "Pending",
}

type StorageTableProps = {
  items: StorageStore[]
}

export function StorageTable({ items }: StorageTableProps): ReactElement {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Connected Projects</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="w-[1%] text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          const typeLabel = storageProviderLabel(item.provider)
          const projects =
            item.connectedProjectNames.length > 0
              ? item.connectedProjectNames.join(", ")
              : "—"
          return (
            <TableRow key={item.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{item.name}</span>
                  <Badge variant="outline">{typeLabel}</Badge>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {projects}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{STATUS_LABEL[item.status]}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatStoreCreatedAt(item.createdAt)}
              </TableCell>
              <TableCell className="text-right">
                <Button type="button" size="sm" variant="ghost" disabled>
                  Browse
                </Button>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
