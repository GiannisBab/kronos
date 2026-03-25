"use client"

import { useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { formatSeconds } from "@/lib/wakapi/utils"
import { AnimatedNumber } from "@/components/shared/animated-number"
import { HugeiconsIcon } from "@hugeicons/react"
import { Fire02Icon, ChartAverageIcon, Target01Icon } from "@hugeicons/core-free-icons"
import type { WakapiGoal, WakapiGoalChartData } from "@/lib/wakapi/types"

interface GoalCardProps {
  goal: WakapiGoal
  todaySeconds?: number | null
}

export function GoalCard({ goal, todaySeconds }: GoalCardProps) {
  const title = goal.custom_title || goal.title
  const rawCurrentPeriod = goal.chart_data.length > 0
    ? goal.chart_data[goal.chart_data.length - 1]
    : undefined

  const isCurrentPeriodToday = useMemo(() => {
    if (!rawCurrentPeriod || goal.delta !== "day") return false
    const periodDate = rawCurrentPeriod.range.date ?? rawCurrentPeriod.range.start?.slice(0, 10)
    if (!periodDate) return false
    const today = new Date().toISOString().slice(0, 10)
    return periodDate === today
  }, [rawCurrentPeriod, goal.delta])

  const currentPeriod = useMemo(() => {
    if (!rawCurrentPeriod) return undefined
    if (isCurrentPeriodToday && todaySeconds != null) {
      return { ...rawCurrentPeriod, actual_seconds: todaySeconds }
    }
    return rawCurrentPeriod
  }, [rawCurrentPeriod, isCurrentPeriodToday, todaySeconds])

  const streakCount = useMemo(() => {
    let streak = 0
    for (let i = goal.chart_data.length - 1; i >= 0; i--) {
      if (goal.chart_data[i].range_status === "success") streak++
      else break
    }
    return streak
  }, [goal.chart_data])

  const successCount = goal.chart_data.filter((d) => d.range_status === "success").length
  const totalPeriods = goal.chart_data.filter((d) => d.range_status !== "ignored").length
  const successRate = totalPeriods > 0 ? Math.round((successCount / totalPeriods) * 100) : 0

  const progressPercent = currentPeriod && currentPeriod.goal_seconds > 0
    ? Math.min(100, (currentPeriod.actual_seconds / currentPeriod.goal_seconds) * 100)
    : 0

  const isComplete = progressPercent >= 100
  const remaining = currentPeriod
    ? Math.max(0, currentPeriod.goal_seconds - currentPeriod.actual_seconds)
    : 0

  return (
    <Card className="gap-0 overflow-hidden py-0">
      {/* Status accent bar */}
      <div
        className={cn(
          "h-1",
          !isComplete && progressPercent === 0 && "bg-muted",
        )}
        style={
          isComplete
            ? { backgroundColor: "var(--primary)" }
            : progressPercent > 0
              ? { backgroundColor: "color-mix(in oklch, var(--primary) 60%, transparent)" }
              : undefined
        }
      />

      <CardContent className="px-5 pb-5 pt-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold leading-snug">{title}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {goal.delta === "day" ? "Daily" : "Weekly"} goal
              {currentPeriod ? ` \u00b7 ${formatSeconds(currentPeriod.goal_seconds)}` : ""}
            </p>
          </div>
          <Badge
            variant="secondary"
            className={cn(
              "shrink-0 text-[11px]",
              !isComplete && progressPercent === 0 && "bg-muted text-muted-foreground",
            )}
            style={
              isComplete
                ? { backgroundColor: "color-mix(in oklch, var(--primary) 15%, transparent)", color: "var(--primary)" }
                : progressPercent > 0
                  ? { backgroundColor: "color-mix(in oklch, var(--primary) 10%, transparent)", color: "color-mix(in oklch, var(--primary) 70%, var(--foreground))" }
                  : undefined
            }
          >
            {isComplete ? "Complete" : progressPercent > 0 ? "In progress" : "Not started"}
          </Badge>
        </div>

        {/* Progress section */}
        {currentPeriod && (
          <div className="mt-4 space-y-4">
            {/* Circular progress + stats row */}
            <div className="flex items-center gap-5">
              {/* Radial progress */}
              <div className="relative flex shrink-0 items-center justify-center">
                <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    strokeWidth="6"
                    className="stroke-muted"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 30}`}
                    strokeDashoffset={`${2 * Math.PI * 30 * (1 - Math.min(progressPercent, 100) / 100)}`}
                    className="transition-all duration-700 ease-out"
                    style={{ stroke: "var(--primary)" }}
                  />
                </svg>
                <span className="absolute text-sm font-semibold tabular-nums">
                  <AnimatedNumber
                    value={Math.round(progressPercent)}
                    format={(v) => `${v}%`}
                    duration={1.2}
                    cacheKey={`goal-${goal.id}-progress`}
                  />
                </span>
              </div>

              {/* Time stats */}
              <div className="flex-1 space-y-1.5">
                <div>
                  <p className="text-xs text-muted-foreground">Progress</p>
                  <p className="text-lg font-semibold tabular-nums tracking-tight">
                    {formatSeconds(currentPeriod.actual_seconds)}
                    <span className="mx-1 text-sm text-muted-foreground">/</span>
                    <span className="text-sm font-medium text-muted-foreground">
                      {formatSeconds(currentPeriod.goal_seconds)}
                    </span>
                  </p>
                </div>
                {!isComplete && remaining > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {formatSeconds(remaining)} remaining
                  </p>
                )}
                {isComplete && (
                  <p className="text-xs font-medium" style={{ color: "var(--primary)" }}>
                    Goal reached!
                  </p>
                )}
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-muted/50 px-3 py-2.5">
              <StatItem
                icon={<HugeiconsIcon icon={Fire02Icon} size={13} strokeWidth={2} />}
                label="Streak"
                value={
                  <AnimatedNumber
                    value={streakCount}
                    format={(v) => `${v} ${goal.delta}${v !== 1 ? "s" : ""}`}
                    duration={0.8}
                    cacheKey={`goal-${goal.id}-streak`}
                  />
                }
              />
              <StatItem
                icon={<HugeiconsIcon icon={Target01Icon} size={13} strokeWidth={2} />}
                label="Hit rate"
                value={
                  <AnimatedNumber
                    value={successRate}
                    format={(v) => `${v}%`}
                    duration={1}
                    cacheKey={`goal-${goal.id}-success-rate`}
                  />
                }
              />
              <StatItem
                icon={<HugeiconsIcon icon={ChartAverageIcon} size={13} strokeWidth={2} />}
                label="Hit"
                value={`${successCount}/${totalPeriods}`}
              />
            </div>

            {/* Activity grid with tooltips */}
            <div>
              <p className="mb-1.5 text-[11px] font-medium text-muted-foreground">
                Last {Math.min(goal.chart_data.length, 21)} {goal.delta === "day" ? "days" : "weeks"}
              </p>
              <TooltipProvider>
                <div className="flex gap-[3px]">
                  {goal.chart_data.slice(-21).map((period, i) => (
                    <ActivityCell key={i} period={period} />
                  ))}
                </div>
              </TooltipProvider>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="text-center">
      <div className="mb-0.5 flex items-center justify-center gap-1 text-muted-foreground">
        {icon}
        <span className="text-[11px]">{label}</span>
      </div>
      <p className="text-xs font-semibold tabular-nums">{value}</p>
    </div>
  )
}

function ActivityCell({ period }: { period: WakapiGoalChartData }) {
  const isSunday = period.range_status === "ignored"
  const statusStyle = isSunday
    ? undefined
    : period.range_status === "success"
      ? { backgroundColor: "var(--primary)" }
      : period.range_status === "fail"
        ? { backgroundColor: "color-mix(in oklch, var(--primary) 25%, transparent)" }
        : undefined

  const tooltipLabel = isSunday
    ? `${period.range.text}: Rest day`
    : `${period.range.text}: ${formatSeconds(period.actual_seconds)} / ${formatSeconds(period.goal_seconds)}`

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <div
            className={cn(
              "h-[22px] flex-1 rounded-sm transition-colors",
              isSunday && "bg-[repeating-linear-gradient(135deg,var(--muted)_0px,var(--muted)_2px,var(--muted-foreground)_2px,var(--muted-foreground)_3px)] opacity-20",
              period.range_status === "pending" && "bg-muted hover:bg-muted-foreground/20",
            )}
            style={statusStyle}
          />
        }
      />
      <TooltipContent side="top">
        <span className="text-xs">{tooltipLabel}</span>
      </TooltipContent>
    </Tooltip>
  )
}
