"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatSeconds, formatPercent, getLanguageColor, getChartColor } from "@/lib/wakapi/utils"
import type { WakapiTimeEntry } from "@/lib/wakapi/types"

interface ProjectBreakdownCardProps {
  title: string
  items: WakapiTimeEntry[]
  displayCount?: number
  type?: "language" | "default"
}

export function ProjectBreakdownCard({
  title,
  items,
  displayCount = 10,
  type = "default",
}: ProjectBreakdownCardProps) {
  const [expanded, setExpanded] = useState(false)
  const visibleCount = expanded ? items.length : displayCount
  const visible = items.slice(0, visibleCount)
  const maxSeconds = items[0]?.total_seconds ?? 1
  const hasMore = items.length > displayCount

  function getColor(name: string, index: number) {
    return type === "language" ? getLanguageColor(name) : getChartColor(index)
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {items.length > 0 && (
            <CardDescription className="text-xs">
              {items.length} total
            </CardDescription>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="space-y-2.5">
          {visible.map((item, i) => (
            <div key={item.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: getColor(item.name, i) }}
                  />
                  <span className="truncate font-medium">{item.name}</span>
                </div>
                <span className="ml-2 shrink-0 text-muted-foreground tabular-nums">
                  {formatSeconds(item.total_seconds)}
                  <span className="ml-1.5 text-muted-foreground/60">
                    {formatPercent(item.percent)}
                  </span>
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-muted">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(item.total_seconds / maxSeconds) * 100}%`,
                    backgroundColor: getColor(item.name, i),
                  }}
                />
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <p className="py-4 text-center text-xs text-muted-foreground">No data</p>
          )}
          {hasMore && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-muted-foreground"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Show less" : `Show all ${items.length}`}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
