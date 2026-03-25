"use client"

import { Suspense } from "react"
import { DateRangePicker } from "./date-range-picker"
import type { DateRangePreset } from "@/hooks/use-date-range"

interface PageHeaderProps {
  title: string
  description?: string
  showDateRange?: boolean
  defaultPreset?: DateRangePreset
  children?: React.ReactNode
}

export function PageHeader({
  title,
  description,
  showDateRange = false,
  defaultPreset,
  children,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {showDateRange && (
          <Suspense>
            <DateRangePicker defaultPreset={defaultPreset} />
          </Suspense>
        )}
        {children}
      </div>
    </div>
  )
}
