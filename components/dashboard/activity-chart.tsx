"use client"

import { useMemo } from "react"
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Cell } from "recharts"
import { format, parseISO } from "date-fns"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatSeconds, getSummaryDayDate } from "@/lib/wakapi/utils"
import type { WakapiSummaryDay } from "@/lib/wakapi/types"

interface ActivityChartProps {
  summaries: WakapiSummaryDay[]
  cumulativeTotalSeconds?: number
}

const chartConfig = {
  hours: {
    label: "Coding Time",
    color: "var(--color-chart-4)",
  },
} satisfies ChartConfig

export function ActivityChart({ summaries, cumulativeTotalSeconds }: ActivityChartProps) {
  const todayStr = format(new Date(), "yyyy-MM-dd")

  const { data, totalSeconds } = useMemo(() => {
    let total = 0
    const points = summaries.map((day) => {
      total += day.grand_total.total_seconds
      const dateStr = getSummaryDayDate(day)
      return {
        date: dateStr,
        label: format(parseISO(dateStr), "EEE, MMM d"),
        hours: +(day.grand_total.total_seconds / 3600).toFixed(2),
        totalSeconds: day.grand_total.total_seconds,
        isToday: dateStr === todayStr,
      }
    })
    return { data: points, totalSeconds: cumulativeTotalSeconds ?? total }
  }, [summaries, cumulativeTotalSeconds, todayStr])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Coding Activity</CardTitle>
        <CardDescription className="text-xs">
          {formatSeconds(totalSeconds)} total
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-2">
        <ChartContainer config={chartConfig} className="aspect-auto h-[220px] w-full">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => format(parseISO(v), "EEE")}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}h`}
              tick={{ fontSize: 11 }}
              width={40}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelKey="label"
                  labelFormatter={(_v, payload) => {
                    const item = payload?.[0]
                    return item?.payload?.label ?? ""
                  }}
                  formatter={(_value, _name, item) => {
                    const seconds = item?.payload?.totalSeconds ?? 0
                    return [formatSeconds(seconds), "Coding Time"]
                  }}
                />
              }
            />
            <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
              {data.map((entry) => (
                <Cell
                  key={entry.date}
                  fill="var(--color-hours)"
                  fillOpacity={entry.isToday ? 1 : 0.5}
                />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
