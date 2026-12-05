import { CalendarBlankIcon, CaretDownIcon } from "@phosphor-icons/react"
import { useState, type ReactElement } from "react"

import { Button } from "@workspace/ui/components/button"
import { Calendar } from "@workspace/ui/components/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { Separator } from "@workspace/ui/components/separator"

import type { CreatedPreset, DateRangeValue } from "../types"
import {
  createdPresetLabel,
  rangeForCreatedPreset,
} from "../utils/filter-deployments"

const QUICK_ACTIONS: {
  value: Exclude<CreatedPreset, "custom">
  label: string
}[] = [
  { value: "last_hour", label: "Last hour" },
  { value: "last_24_hours", label: "Last 24 hours" },
  { value: "last_7_days", label: "Last 7 days" },
  { value: "last_30_days", label: "Last 30 days" },
]

type CreatedFilterControlProps = {
  createdPreset: CreatedPreset | null
  customRange: DateRangeValue
  /** Earliest selectable day (e.g. oldest Project createdAt). */
  minDate: Date
  onChange: (next: {
    createdPreset: CreatedPreset | null
    customRange: DateRangeValue
  }) => void
}

export function CreatedFilterControl({
  createdPreset,
  customRange,
  minDate,
  onChange,
}: CreatedFilterControlProps): ReactElement {
  const [open, setOpen] = useState(false)
  const [draftPreset, setDraftPreset] = useState<CreatedPreset | null>(
    createdPreset
  )
  const [draftRange, setDraftRange] = useState<DateRangeValue>(customRange)
  const maxDate = new Date()

  const calendarRange: DateRangeValue =
    draftPreset === "custom"
      ? draftRange
      : draftPreset
        ? rangeForCreatedPreset(draftPreset)
        : draftRange

  function syncDraftFromProps() {
    setDraftPreset(createdPreset)
    setDraftRange(
      createdPreset === "custom"
        ? customRange
        : createdPreset
          ? rangeForCreatedPreset(createdPreset)
          : { from: undefined, to: undefined }
    )
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) syncDraftFromProps()
  }

  function applyQuickAction(preset: Exclude<CreatedPreset, "custom">) {
    const range = rangeForCreatedPreset(preset)
    onChange({ createdPreset: preset, customRange: range })
    setDraftPreset(preset)
    setDraftRange(range)
    setOpen(false)
  }

  function applyCustomRange() {
    if (draftPreset !== "custom" || !draftRange.from || !draftRange.to) return
    onChange({ createdPreset: "custom", customRange: draftRange })
    setOpen(false)
  }

  function resetToLastHour() {
    applyQuickAction("last_hour")
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-w-44 justify-between gap-2"
            aria-label="Created date range"
          />
        }
      >
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <CalendarBlankIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">
            {createdPresetLabel(createdPreset, customRange)}
          </span>
        </span>
        <CaretDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        collisionAvoidance={{ align: "none" }}
        className="w-auto gap-0 p-0"
      >
        <div className="flex flex-col sm:flex-row">
          <div className="flex flex-col gap-0.5 border-b border-border p-2 sm:w-44 sm:border-r sm:border-b-0">
            {QUICK_ACTIONS.map((action) => {
              const selected = draftPreset === action.value
              return (
                <Button
                  key={action.label}
                  type="button"
                  variant={selected ? "secondary" : "ghost"}
                  size="sm"
                  className="justify-start"
                  aria-pressed={selected}
                  onClick={() => applyQuickAction(action.value)}
                >
                  {action.label}
                </Button>
              )
            })}
          </div>

          <div className="p-2">
            <Calendar
              mode="range"
              numberOfMonths={1}
              selected={calendarRange}
              onSelect={(next) => {
                setDraftPreset("custom")
                setDraftRange({
                  from: next?.from,
                  to: next?.to,
                })
              }}
              defaultMonth={calendarRange.from ?? maxDate}
              startMonth={minDate}
              endMonth={maxDate}
              disabled={{ before: minDate, after: maxDate }}
            />
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-end gap-1 p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetToLastHour}
          >
            Reset
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={
              draftPreset !== "custom" || !draftRange.from || !draftRange.to
            }
            onClick={applyCustomRange}
          >
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
