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
import { getLanguageColor, formatSeconds, getSummaryDayDate } from "@/lib/wakapi/utils"
import type { WakapiSummaryDay } from "@/lib/wakapi/types"

interface LanguageTrendProps {
  summaries: WakapiSummaryDay[]
}

export function LanguageTrend({ summaries }: LanguageTrendProps) {
  const { data, topLanguages, chartConfig } = useMemo(() => {
    const langTotals: Record<string, number> = {}
    summaries.forEach((day) => {
      day.languages.forEach((l) => {
        langTotals[l.name] = (langTotals[l.name] ?? 0) + l.total_seconds
      })
    })

    const topLangs = Object.entries(langTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name)

    const config: ChartConfig = {}
    topLangs.forEach((name) => {
      config[name] = { label: name, color: getLanguageColor(name) }
    })

    const chartData = summaries.map((day) => {
      const point: Record<string, string | number> = { date: getSummaryDayDate(day) }
      topLangs.forEach((name) => {
        const lang = day.languages.find((l) => l.name === name)
        point[name] = lang ? +(lang.total_seconds / 3600).toFixed(2) : 0
      })
      return point
    })

    return { data: chartData, topLanguages: topLangs, chartConfig: config }
  }, [summaries])

  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Language Trend</CardTitle>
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
            {topLanguages.map((name) => (
              <Area
                key={name}
                type="monotone"
                dataKey={name}
                stroke={getLanguageColor(name)}
                fill={getLanguageColor(name)}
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
