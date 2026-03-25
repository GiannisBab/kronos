"use client"

import { useMemo } from "react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts"
import { format, parseISO } from "date-fns"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getChartColor, formatSeconds, getSummaryDayDate } from "@/lib/wakapi/utils"
import type { WakapiSummaryDay } from "@/lib/wakapi/types"

interface EditorTrendProps {
  summaries: WakapiSummaryDay[]
}

export function EditorTrend({ summaries }: EditorTrendProps) {
  const { data, topEditors, chartConfig } = useMemo(() => {
    const editorTotals: Record<string, number> = {}
    summaries.forEach((day) => {
      day.editors.forEach((e) => {
        editorTotals[e.name] = (editorTotals[e.name] ?? 0) + e.total_seconds
      })
    })

    const topEds = Object.entries(editorTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name)

    const config: ChartConfig = {}
    topEds.forEach((name, i) => {
      config[name] = { label: name, color: getChartColor(i) }
    })

    const chartData = summaries.map((day) => {
      const point: Record<string, string | number> = { date: getSummaryDayDate(day) }
      topEds.forEach((name) => {
        const editor = day.editors.find((e) => e.name === name)
        point[name] = editor ? +(editor.total_seconds / 3600).toFixed(2) : 0
      })
      return point
    })

    return { data: chartData, topEditors: topEds, chartConfig: config }
  }, [summaries])

  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Editor Trend</CardTitle>
      </CardHeader>
      <CardContent className="pb-2">
        <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => format(parseISO(v as string), "MMM d")}
              tick={{ fontSize: 11 }}
              interval="preserveStartEnd"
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
                  labelFormatter={(_, payload) => {
                    const item = payload?.[0]
                    const date = item?.payload?.date
                    return date ? format(parseISO(date as string), "EEE, MMM d") : ""
                  }}
                  formatter={(value, name) => [formatSeconds(Math.round(Number(value) * 3600)), name]}
                />
              }
            />
            {topEditors.map((name, i) => (
              <Area
                key={name}
                type="monotone"
                dataKey={name}
                stroke={getChartColor(i)}
                fill={getChartColor(i)}
                fillOpacity={0.1}
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
