"use client"

import { useState, useCallback } from "react"
import { format, parseISO } from "date-fns"
import { HugeiconsIcon } from "@hugeicons/react"
import { Calendar03Icon } from "@hugeicons/core-free-icons"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Separator } from "@/components/ui/separator"
import {
  useDateRange,
  DATE_RANGE_PRESETS,
  type DateRangePreset,
} from "@/hooks/use-date-range"
import { cn } from "@/lib/utils"
import type { DateRange } from "react-day-picker"

interface DateRangePickerProps {
  defaultPreset?: DateRangePreset
}

export function DateRangePicker({ defaultPreset }: DateRangePickerProps) {
  const { range, setPreset, setCustomRange } = useDateRange(defaultPreset)
  const [open, setOpen] = useState(false)
  const [showCalendar, setShowCalendar] = useState(false)
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(undefined)

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen)
    if (nextOpen && range.preset === "custom") {
      setSelectedRange({
        from: parseISO(range.start),
        to: parseISO(range.end),
      })
      setShowCalendar(true)
    }
  }, [range])

  const handlePresetClick = (preset: DateRangePreset) => {
    setPreset(preset)
    setShowCalendar(false)
    setOpen(false)
  }

  const handleApplyCustom = () => {
    if (selectedRange?.from && selectedRange?.to) {
      setCustomRange(
        format(selectedRange.from, "yyyy-MM-dd"),
        format(selectedRange.to, "yyyy-MM-dd"),
      )
      setOpen(false)
      setShowCalendar(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button variant="outline" size="sm">
            <HugeiconsIcon icon={Calendar03Icon} size={14} strokeWidth={2} data-icon="inline-start" />
            <span className="text-xs">{range.label}</span>
          </Button>
        }
      />
      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={8}
        className={cn(
          "p-0",
          showCalendar ? "w-auto" : "w-52",
        )}
      >
        {showCalendar ? (
          <div className="flex flex-col">
            <Calendar
              mode="range"
              selected={selectedRange}
              onSelect={setSelectedRange}
              disabled={(date) => date > new Date()}
              numberOfMonths={1}
            />
            <Separator />
            <div className="flex items-center gap-2 px-3 py-2">
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 text-xs"
                onClick={() => setShowCalendar(false)}
              >
                Back
              </Button>
              <Button
                size="sm"
                className="flex-1 text-xs"
                disabled={!selectedRange?.from || !selectedRange?.to}
                onClick={handleApplyCustom}
              >
                Apply
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col py-1">
            {DATE_RANGE_PRESETS.map((p) => (
              <button
                key={p.value}
                onClick={() => handlePresetClick(p.value)}
                className={cn(
                  "w-full px-3 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                  range.preset === p.value && "bg-accent font-medium text-accent-foreground",
                )}
              >
                {p.label}
              </button>
            ))}
            <Separator className="my-1" />
            <button
              onClick={() => setShowCalendar(true)}
              className={cn(
                "w-full px-3 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                range.preset === "custom" && "bg-accent font-medium text-accent-foreground",
              )}
            >
              Custom Range...
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
