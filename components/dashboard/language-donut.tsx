"use client"

import { useMemo } from "react"
import { PieChart, Pie, Cell } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getLanguageColor, formatPercent, formatSeconds, formatSecondsCompact } from "@/lib/wakapi/utils"
import type { WakapiTimeEntry } from "@/lib/wakapi/types"

interface LanguageDonutProps {
  languages: WakapiTimeEntry[]
}

export function LanguageDonut({ languages }: LanguageDonutProps) {
  const top = useMemo(() => languages.slice(0, 8), [languages])

  const chartConfig = useMemo(() => {
    const config: ChartConfig = {}
    top.forEach((lang) => {
      config[lang.name] = {
        label: lang.name,
        color: getLanguageColor(lang.name),
      }
    })
    return config
  }, [top])

  const data = useMemo(
    () =>
      top.map((lang) => ({
        name: lang.name,
        value: lang.total_seconds,
        percent: lang.percent,
        fill: getLanguageColor(lang.name),
      })),
    [top]
  )

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Languages</CardTitle>
      </CardHeader>
      <CardContent className="pb-3">
        {top.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">No language data</p>
        ) : (
          <div className="flex items-center gap-4">
            <ChartContainer config={chartConfig} className="aspect-square h-[160px]">
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => [formatSeconds(value as number), name]}
                    />
                  }
                />
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={40}
                  outerRadius={70}
                  strokeWidth={2}
                  stroke="var(--color-background)"
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="flex flex-1 flex-col gap-1.5">
              {top.map((lang) => (
                <div key={lang.name} className="flex items-center gap-2 text-xs">
                  <div
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: getLanguageColor(lang.name) }}
                  />
                  <span className="flex-1 truncate text-muted-foreground">{lang.name}</span>
                  <span className="shrink-0 text-muted-foreground/60 tabular-nums">{formatSecondsCompact(lang.total_seconds)}</span>
                  <span className="shrink-0 font-medium tabular-nums">{formatPercent(lang.percent)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
