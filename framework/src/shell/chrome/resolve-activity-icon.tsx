import {
  BuildingsIcon,
  CubeIcon,
  DatabaseIcon,
  FolderIcon,
  GitBranchIcon,
  HardDrivesIcon,
  LockIcon,
  RocketIcon,
  SquaresFourIcon,
  type Icon,
} from "@phosphor-icons/react"
import type { ReactElement } from "react"

const ICON_MAP: Record<string, Icon> = {
  Buildings: BuildingsIcon,
  Cube: CubeIcon,
  Database: DatabaseIcon,
  Folder: FolderIcon,
  GitBranch: GitBranchIcon,
  HardDrives: HardDrivesIcon,
  Lock: LockIcon,
  Rocket: RocketIcon,
  SquaresFour: SquaresFourIcon,
}

export function resolveActivityIcon(
  iconName: string | undefined,
  className = "size-4"
): ReactElement {
  const Icon = (iconName && ICON_MAP[iconName]) || SquaresFourIcon
  return <Icon className={className} weight="regular" />
}
