import type { ReactElement } from "react"

import { Badge } from "@workspace/ui/components/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

import type { DeploymentListItem } from "../types"
import { formatDeploymentTime } from "../utils/format"

import { DeploymentStatus } from "./deployment-status"

const ENVIRONMENT_LABEL = {
  production: "Production",
  preview: "Preview",
} as const

type DeploymentsTableProps = {
  items: DeploymentListItem[]
}

export function DeploymentsTable({
  items,
}: DeploymentsTableProps): ReactElement {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Project</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Environment</TableHead>
          <TableHead>Ref</TableHead>
          <TableHead>Author</TableHead>
          <TableHead>Time</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium">{item.projectName}</TableCell>
            <TableCell>
              <DeploymentStatus status={item.status} />
            </TableCell>
            <TableCell>
              <Badge variant="outline">
                {ENVIRONMENT_LABEL[item.environment]}
              </Badge>
            </TableCell>
            <TableCell className="font-mono text-muted-foreground">
              {item.ref ?? "—"}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {item.author ?? "—"}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatDeploymentTime(item.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
