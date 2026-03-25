"use client"

import { useMemo } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts"
import { getDay } from "date-fns"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatSeconds, getSummaryDayDate } from "@/lib/wakapi/utils"
import type { WakapiSummaryDay } from "@/lib/wakapi/types"

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const chartConfig = {
  hours: {
    label: "Avg Hours",
    color: "var(--color-chart-3)",
  },
} satisfies ChartConfig

interface WeekdayChartProps {
  summaries: WakapiSummaryDay[]
}

export function WeekdayChart({ summaries }: WeekdayChartProps) {
  const data = useMemo(() => {
    const weekdayTotals: number[] = [0, 0, 0, 0, 0, 0, 0]
    const weekdayCounts: number[] = [0, 0, 0, 0, 0, 0, 0]

    summaries.forEach((day) => {
      const secs = day.grand_total.total_seconds
      if (secs <= 0) return
      const d = new Date(getSummaryDayDate(day) + "T12:00:00")
      const dow = getDay(d)
      const adjusted = dow === 0 ? 6 : dow - 1
      weekdayTotals[adjusted] += secs
      weekdayCounts[adjusted] += 1
    })

    return WEEKDAYS.map((name, i) => {
      const avgSeconds = weekdayCounts[i] > 0 ? weekdayTotals[i] / weekdayCounts[i] : 0
      return {
        day: name,
        hours: +(avgSeconds / 3600).toFixed(2),
        avgSeconds,
      }
    })
  }, [summaries])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Weekday Averages</CardTitle>
      </CardHeader>
      <CardContent className="pb-2">
        <ChartContainer config={chartConfig} className="aspect-auto h-[220px] w-full">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}h`}
              tick={{ fontSize: 11 }}
              width={40}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent formatter={(_value, _name, item) => [
                  `${formatSeconds(Math.floor(item?.payload?.avgSeconds ?? 0))} avg`,
                  "Coding Time",
                ]} />
              }
            />
            <Bar dataKey="hours" fill="var(--color-hours)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
