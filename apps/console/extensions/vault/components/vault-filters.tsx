import type { ReactElement } from "react"

import type { ProjectEnvironment } from "@thatlad/environments"
import type { Project } from "@thatlad/framework/client"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@workspace/ui/components/combobox"

import type { VaultFilterState } from "../types"

type EnvironmentOption = {
  value: string
  label: string
}

type ProjectOption = {
  value: string
  label: string
}

type VaultFiltersProps = {
  filters: VaultFilterState
  projects: Project[]
  environments: ProjectEnvironment[]
  onFiltersChange: (next: VaultFilterState) => void
}

export function VaultFilters({
  filters,
  projects,
  environments,
  onFiltersChange,
}: VaultFiltersProps): ReactElement {
  const projectAnchor = useComboboxAnchor()
  const environmentAnchor = useComboboxAnchor()

  function patch(partial: Partial<VaultFilterState>) {
    onFiltersChange({ ...filters, ...partial })
  }

  const environmentItems: EnvironmentOption[] = [...environments]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => ({
      value: item.id,
      label: item.name,
    }))

  const projectItems: ProjectOption[] = [...projects]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((project) => ({
      value: project.id,
      label: project.name,
    }))

  const selectedEnvironments = environmentItems.filter((item) =>
    filters.environments.includes(item.value)
  )
  const selectedProjects = projectItems.filter((item) =>
    filters.projectIds.includes(item.value)
  )

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <Combobox
        multiple
        items={projectItems}
        value={selectedProjects}
        onValueChange={(next) => {
          patch({
            projectIds: Array.isArray(next)
              ? next.map((item) => item.value)
              : [],
          })
        }}
        itemToStringLabel={(item) => item.label}
        itemToStringValue={(item) => item.value}
        isItemEqualToValue={(a, b) => a.value === b.value}
      >
        <ComboboxChips
          ref={projectAnchor}
          className="w-full min-w-0 sm:max-w-md"
        >
          <ComboboxValue>
            {(values: ProjectOption[]) =>
              values.map((item) => (
                <ComboboxChip key={item.value}>{item.label}</ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput
            placeholder={
              selectedProjects.length === 0 ? "All projects" : "Add project…"
            }
            aria-label="Filter by project"
            disabled={projectItems.length === 0}
          />
        </ComboboxChips>
        <ComboboxContent anchor={projectAnchor} className="w-56">
          <ComboboxEmpty>No projects found</ComboboxEmpty>
          <ComboboxList>
            {(item: ProjectOption) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      <Combobox
        multiple
        items={environmentItems}
        value={selectedEnvironments}
        onValueChange={(next) => {
          patch({
            environments: Array.isArray(next)
              ? next.map((item) => item.value)
              : [],
          })
        }}
        itemToStringLabel={(item) => item.label}
        itemToStringValue={(item) => item.value}
        isItemEqualToValue={(a, b) => a.value === b.value}
      >
        <ComboboxChips
          ref={environmentAnchor}
          className="w-full min-w-0 sm:max-w-56 sm:min-w-40"
        >
          <ComboboxValue>
            {(values: EnvironmentOption[]) =>
              values.map((item) => (
                <ComboboxChip key={item.value}>{item.label}</ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput
            placeholder={
              selectedEnvironments.length === 0
                ? "All environments"
                : "Add environment…"
            }
            aria-label="Filter by environment"
            disabled={environmentItems.length === 0}
          />
        </ComboboxChips>
        <ComboboxContent anchor={environmentAnchor} className="w-56">
          <ComboboxEmpty>No environments found</ComboboxEmpty>
          <ComboboxList>
            {(item: EnvironmentOption) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
