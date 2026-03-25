"use client"

import { useMemo } from "react"
import { format, parseISO, getDay, subDays, eachDayOfInterval, getMonth } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { formatSeconds, getSummaryDayDate } from "@/lib/wakapi/utils"
import type { WakapiSummaryDay } from "@/lib/wakapi/types"

interface HeatmapProps {
  summaries: WakapiSummaryDay[]
  title?: string
}

function getIntensityLevel(seconds: number, maxSeconds: number): number {
  if (seconds === 0) return 0
  const ratio = seconds / maxSeconds
  if (ratio < 0.25) return 1
  if (ratio < 0.5) return 2
  if (ratio < 0.75) return 3
  return 4
}

const INTENSITY_OPACITY = [0, 0.25, 0.5, 0.75, 1] as const

const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""]
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export function Heatmap({ summaries, title = "Activity Map" }: HeatmapProps) {
  const { grid, maxSeconds, monthLabels, totalSeconds, activeDays } = useMemo(() => {
    const dataMap = new Map<string, number>()
    let max = 0
    let total = 0
    let active = 0
    summaries.forEach((day) => {
      const secs = day.grand_total.total_seconds
      const dateKey = getSummaryDayDate(day)
      dataMap.set(dateKey, secs)
      if (secs > max) max = secs
      total += secs
      if (secs > 0) active++
    })

    const endDate = new Date()
    const startDate = subDays(endDate, 364)
    const days = eachDayOfInterval({ start: startDate, end: endDate })

    const weeks: { date: string; seconds: number; dayOfWeek: number; month: number }[][] = []
    let currentWeek: { date: string; seconds: number; dayOfWeek: number; month: number }[] = []

    days.forEach((d) => {
      const dateStr = format(d, "yyyy-MM-dd")
      const dayOfWeek = getDay(d)
      const adjustedDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1

      if (adjustedDay === 0 && currentWeek.length > 0) {
        weeks.push(currentWeek)
        currentWeek = []
      }

      currentWeek.push({
        date: dateStr,
        seconds: dataMap.get(dateStr) ?? 0,
        dayOfWeek: adjustedDay,
        month: getMonth(d),
      })
    })

    if (currentWeek.length > 0) weeks.push(currentWeek)

    const labels: { label: string; weekIndex: number }[] = []
    let lastMonth = -1
    weeks.forEach((week, wi) => {
      const firstDay = week[0]
      if (firstDay) {
        const month = firstDay.month
        if (month !== lastMonth) {
          labels.push({ label: MONTH_NAMES[month], weekIndex: wi })
          lastMonth = month
        }
      }
    })

    return { grid: weeks, maxSeconds: max || 1, monthLabels: labels, totalSeconds: total, activeDays: active }
  }, [summaries])

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <p className="text-xs text-muted-foreground">
            {formatSeconds(totalSeconds)} in the last year
            {activeDays > 0 && ` across ${activeDays} days`}
          </p>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <TooltipProvider>
        <div className="flex gap-[3px]">
          <div className="flex flex-col gap-[3px] pr-1 pt-[18px]">
            {DAY_LABELS.map((label, i) => (
              <div key={i} className="flex h-[11px] items-center text-[10px] leading-none text-muted-foreground">
                {label}
              </div>
            ))}
          </div>
          <div className="flex-1 overflow-x-auto">
            <div className="relative">
              <div className="flex gap-[3px] pb-0.5" style={{ height: 14 }}>
                {monthLabels.map(({ label, weekIndex }) => (
                  <span
                    key={`${label}-${weekIndex}`}
                    className="absolute text-[10px] leading-none text-muted-foreground"
                    style={{ left: weekIndex * 14 }}
                  >
                    {label}
                  </span>
                ))}
              </div>
              <div className="flex gap-[3px]">
                {grid.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-[3px]">
                    {Array.from({ length: 7 }).map((_, dayIdx) => {
                      const cell = week.find((c) => c.dayOfWeek === dayIdx)
                      if (!cell) {
                        return <div key={dayIdx} className="size-[11px] rounded-[2px]" />
                      }
                      return (
                        <Tooltip key={dayIdx}>
                          <TooltipTrigger
                            className={cn(
                              "size-[11px] rounded-[2px] transition-colors",
                              getIntensityLevel(cell.seconds, maxSeconds) === 0 && "bg-muted",
                            )}
                            style={
                              getIntensityLevel(cell.seconds, maxSeconds) > 0
                                ? {
                                    backgroundColor: `color-mix(in oklch, var(--primary) ${INTENSITY_OPACITY[getIntensityLevel(cell.seconds, maxSeconds)] * 100}%, transparent)`,
                                  }
                                : undefined
                            }
                          />
                          <TooltipContent side="top" className="text-xs">
                            <p className="font-medium">
                              {format(parseISO(cell.date), "EEE, MMM d, yyyy")}
                            </p>
                            <p className="text-muted-foreground">
                              {cell.seconds > 0 ? formatSeconds(cell.seconds) : "No activity"}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        </TooltipProvider>
        <div className="mt-2 flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground">
          <span>Less</span>
          <div className="size-[11px] rounded-[2px] bg-muted" />
          {INTENSITY_OPACITY.slice(1).map((opacity) => (
            <div
              key={opacity}
              className="size-[11px] rounded-[2px]"
              style={{
                backgroundColor: `color-mix(in oklch, var(--primary) ${opacity * 100}%, transparent)`,
              }}
            />
          ))}
          <span>More</span>
        </div>
      </CardContent>
    </Card>
  )
}
