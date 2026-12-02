import {
  CubeIcon,
  DatabaseIcon,
  FolderIcon,
  SquaresFourIcon,
  type Icon,
} from "@phosphor-icons/react"
import type { ReactElement } from "react"

const ICON_MAP: Record<string, Icon> = {
  Cube: CubeIcon,
  Database: DatabaseIcon,
  Folder: FolderIcon,
  SquaresFour: SquaresFourIcon,
}

export function resolveActivityIcon(
  iconName: string | undefined,
  className = "size-4"
): ReactElement {
  const Icon = (iconName && ICON_MAP[iconName]) || SquaresFourIcon
  return <Icon className={className} weight="regular" />
}
