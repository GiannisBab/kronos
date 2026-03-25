"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { Clock01Icon, ChartAverageIcon, SparklesIcon, Target01Icon } from "@hugeicons/core-free-icons"
import { StatCard } from "@/components/shared/stat-card"
import { formatSecondsCompact } from "@/lib/wakapi/utils"
import { format, parseISO } from "date-fns"
import type { WakapiAllTimeResponse } from "@/lib/wakapi/types"

interface StatsCardsProps {
  todaySeconds: number
  yesterdaySeconds: number | null
  dailyAverage: number
  allTimeDailyAverage: number | null
  bestDay: { date: string; total_seconds: number } | null
  allTime: WakapiAllTimeResponse | null
}

function formatDiffRounded(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.round((totalSeconds % 3600) / 60)
  if (hours === 0 && minutes === 0) return "<1m"
  if (hours === 0) return `${minutes}m`
  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
}

function buildTimeTrend(current: number, previous: number | null): { value: string; positive: boolean } | undefined {
  if (previous == null) return undefined
  const diff = current - previous
  if (Math.abs(diff) < 30) return undefined
  const sign = diff > 0 ? "+" : "\u2212"
  return { value: `${sign}${formatDiffRounded(Math.abs(diff))}`, positive: diff > 0 }
}

export function StatsCards({ todaySeconds, yesterdaySeconds, dailyAverage, allTimeDailyAverage, bestDay, allTime }: StatsCardsProps) {
  const allTimeTotal = allTime?.data?.total_seconds ?? 0

  const todayTrend = buildTimeTrend(todaySeconds, yesterdaySeconds)
  const avgTrend = buildTimeTrend(dailyAverage, allTimeDailyAverage)

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        title="Today"
        value={formatSecondsCompact(todaySeconds)}
        animatedValue={todaySeconds}
        formatValue="seconds"
        cacheKey="stats-today"
        icon={<HugeiconsIcon icon={Clock01Icon} size={16} strokeWidth={2} />}
        trend={todayTrend}
        subtitle={todayTrend ? "vs yesterday" : undefined}
      />
      <StatCard
        title="Daily Average"
        value={formatSecondsCompact(dailyAverage)}
        animatedValue={dailyAverage}
        formatValue="seconds"
        cacheKey="stats-daily-avg"
        icon={<HugeiconsIcon icon={ChartAverageIcon} size={16} strokeWidth={2} />}
        trend={avgTrend}
        subtitle={avgTrend ? "vs all-time avg" : undefined}
      />
      <StatCard
        title="All Time"
        value={allTime?.data?.text ?? "—"}
        animatedValue={allTimeTotal > 0 ? allTimeTotal : undefined}
        formatValue="seconds"
        cacheKey="stats-all-time"
        icon={<HugeiconsIcon icon={SparklesIcon} size={16} strokeWidth={2} />}
      />
      <StatCard
        title="Best Day"
        value={bestDay ? formatSecondsCompact(bestDay.total_seconds) : "—"}
        animatedValue={bestDay ? bestDay.total_seconds : undefined}
        formatValue="seconds"
        cacheKey="stats-best-day"
        subtitle={bestDay?.date ? format(parseISO(bestDay.date), "MMM d, yyyy") : undefined}
        icon={<HugeiconsIcon icon={Target01Icon} size={16} strokeWidth={2} />}
      />
    </div>
  )
}
