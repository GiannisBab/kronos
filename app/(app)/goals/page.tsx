import { wakapiFetch, getProviderLabel } from "@/lib/wakapi/client"
import { endpoints } from "@/lib/wakapi/endpoints"
import type { WakapiGoalsResponse, WakapiSummariesResponse } from "@/lib/wakapi/types"
import { RefreshButton } from "@/components/shared/refresh-button"
import { EmptyState } from "@/components/shared/empty-state"
import { GoalCard } from "./goal-card"
import { HugeiconsIcon } from "@hugeicons/react"
import { Target01Icon, CheckmarkCircle02Icon, Fire02Icon, ChartAverageIcon } from "@hugeicons/core-free-icons"

export default async function GoalsPage() {
  const [goalsResult, todayResult] = await Promise.allSettled([
    wakapiFetch<WakapiGoalsResponse>(endpoints.goals()),
    wakapiFetch<WakapiSummariesResponse>(endpoints.summaries({ range: "Today" })),
  ])

  const goalList = goalsResult.status === "fulfilled" ? goalsResult.value.data ?? [] : []
  const todaySeconds = todayResult.status === "fulfilled"
    ? todayResult.value.cumulative_total?.seconds ?? null
    : null

  const onTrackCount = goalList.filter((g) => g.status === "success").length
  const totalGoals = goalList.length

  const bestStreak = goalList.reduce((best, goal) => {
    let streak = 0
    for (let i = goal.chart_data.length - 1; i >= 0; i--) {
      if (goal.chart_data[i].range_status === "success") streak++
      else break
    }
    return Math.max(best, streak)
  }, 0)

  const avgSuccessRate = totalGoals > 0
    ? Math.round(
        goalList.reduce((sum, goal) => {
          const total = goal.chart_data.filter((d) => d.range_status !== "ignored").length
          const success = goal.chart_data.filter((d) => d.range_status === "success").length
          return sum + (total > 0 ? (success / total) * 100 : 0)
        }, 0) / totalGoals
      )
    : 0

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Goals</h1>
          <p className="text-sm text-muted-foreground">
            Track your coding goals and streaks.
          </p>
        </div>
        <RefreshButton />
      </div>

      {goalList.length > 0 ? (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryCard
              icon={<HugeiconsIcon icon={Target01Icon} size={14} strokeWidth={2} />}
              label="Total Goals"
              value={String(totalGoals)}
            />
            <SummaryCard
              icon={<HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} strokeWidth={2} />}
              label="On Track"
              value={`${onTrackCount}/${totalGoals}`}
              accent={onTrackCount === totalGoals && totalGoals > 0 ? "success" : undefined}
            />
            <SummaryCard
              icon={<HugeiconsIcon icon={Fire02Icon} size={14} strokeWidth={2} />}
              label="Best Streak"
              value={`${bestStreak} day${bestStreak !== 1 ? "s" : ""}`}
            />
            <SummaryCard
              icon={<HugeiconsIcon icon={ChartAverageIcon} size={14} strokeWidth={2} />}
              label="Avg Hit Rate"
              value={`${avgSuccessRate}%`}
            />
          </div>

          {/* Goal cards */}
          <div className="grid gap-4 lg:grid-cols-2">
            {goalList.map((goal) => (
              <GoalCard key={goal.id} goal={goal} todaySeconds={todaySeconds} />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={<HugeiconsIcon icon={Target01Icon} size={32} strokeWidth={1.5} />}
          title="No goals yet"
          description={`Create goals in your ${getProviderLabel()} settings to start tracking them here.`}
        />
      )}
    </div>
  )
}

function SummaryCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode
  label: string
  value: string
  accent?: "success"
}) {
  return (
    <div className="rounded-lg border bg-card px-4 py-3">
      <div className="flex items-center gap-1.5">
        <div className="text-muted-foreground">{icon}</div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      <p
        className="mt-1 text-lg font-semibold tabular-nums tracking-tight"
        style={accent === "success" ? { color: "var(--primary)" } : undefined}
      >
        {value}
      </p>
    </div>
  )
}
