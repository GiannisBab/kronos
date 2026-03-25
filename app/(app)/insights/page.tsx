import { wakapiFetch } from "@/lib/wakapi/client"
import { endpoints } from "@/lib/wakapi/endpoints"
import type { WakapiSummariesResponse } from "@/lib/wakapi/types"
import { resolveSummaryParams } from "@/lib/wakapi/ranges"
import { Heatmap } from "@/components/charts/heatmap"
import { WeekdayChart } from "@/components/charts/weekday-chart"
import { BreakdownCard } from "@/components/shared/breakdown-card"
import { DateRangePicker } from "@/components/shared/date-range-picker"
import { RefreshButton } from "@/components/shared/refresh-button"
import { formatSeconds, aggregateSummaryField, getSummaryDayDate } from "@/lib/wakapi/utils"
import { addDays, format, parseISO } from "date-fns"
import { DataFetchError } from "@/components/shared/data-fetch-error"
import { Suspense } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Clock01Icon,
  ChartAverageIcon,
  Calendar03Icon,
  SourceCodeIcon,
  Folder01Icon,
  Target01Icon,
  ComputerIcon,
  CodeIcon,
} from "@hugeicons/core-free-icons"

const PRESET_LABELS: Record<string, string> = {
  today: "today",
  yesterday: "yesterday",
  this_week: "this week",
  this_month: "this month",
  this_year: "this year",
  past_7_days: "the past 7 days",
  past_30_days: "the past 30 days",
  past_6_months: "the past 6 months",
  past_12_months: "the past 12 months",
  all_time: "all time",
}

async function fetchInsightsData(preset: string, customStart?: string, customEnd?: string) {
  const summaryParams = resolveSummaryParams(preset, customStart, customEnd)

  const today = new Date()
  const yearAgo = new Date(today)
  yearAgo.setFullYear(yearAgo.getFullYear() - 1)
  const heatmapStart = format(yearAgo, "yyyy-MM-dd")
  const heatmapEnd = format(addDays(today, 1), "yyyy-MM-dd")

  const [summaries, heatmapSummaries] = await Promise.allSettled([
    wakapiFetch<WakapiSummariesResponse>(endpoints.summaries(summaryParams)),
    wakapiFetch<WakapiSummariesResponse>(endpoints.summaries({ start: heatmapStart, end: heatmapEnd })),
  ])

  const allFailed =
    summaries.status === "rejected" &&
    heatmapSummaries.status === "rejected"

  return {
    summaries: summaries.status === "fulfilled" ? summaries.value : null,
    heatmapSummaries: heatmapSummaries.status === "fulfilled" ? heatmapSummaries.value : null,
    allFailed,
  }
}

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; start?: string; end?: string }>
}) {
  const { range: rangePreset, start: customStart, end: customEnd } = await searchParams
  const preset = rangePreset ?? "past_30_days"
  const { summaries, heatmapSummaries, allFailed } = await fetchInsightsData(preset, customStart, customEnd)

  if (allFailed) return <DataFetchError />

  const summaryDays = summaries?.data ?? []

  const categories = aggregateSummaryField(summaryDays, "categories")
  const topLanguages = aggregateSummaryField(summaryDays, "languages").slice(0, 3).map((l) => l.name)
  const topProjects = aggregateSummaryField(summaryDays, "projects").slice(0, 3).map((p) => p.name)
  const topOS = aggregateSummaryField(summaryDays, "operating_systems")[0]?.name
  const topEditor = aggregateSummaryField(summaryDays, "editors")[0]?.name

  const periodLabel = PRESET_LABELS[preset] ?? "this period"

  const bestDay = summaryDays.reduce<{ date: string; total_seconds: number } | undefined>((best, day) => {
    const secs = day.grand_total.total_seconds
    return (!best || secs > best.total_seconds) ? { date: getSummaryDayDate(day), total_seconds: secs } : best
  }, undefined)

  const activeDays = summaryDays.filter((d) => d.grand_total.total_seconds > 0).length
  const totalDays = summaryDays.length
  const totalRangeSeconds = summaries?.cumulative_total?.seconds ?? 0

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Insights</h1>
          <p className="text-sm text-muted-foreground">
            Patterns and trends in your coding activity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RefreshButton />
          <Suspense>
            <DateRangePicker defaultPreset="past_30_days" />
          </Suspense>
        </div>
      </div>

      <Heatmap summaries={heatmapSummaries?.data ?? []} />

      <div className="grid gap-4 lg:grid-cols-2">
        <WeekdayChart summaries={summaries?.data ?? []} />
        <BreakdownCard title="Categories" items={categories} />
      </div>

      {/* Narrative summary blurbs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <NarrativeCard
          label="Total Time"
          icon={<HugeiconsIcon icon={Clock01Icon} size={14} strokeWidth={2} />}
          text={
            totalRangeSeconds > 0
              ? `You coded ${formatSeconds(totalRangeSeconds)} ${periodLabel}.`
              : "No data available."
          }
        />
        <NarrativeCard
          label="Daily Average"
          icon={<HugeiconsIcon icon={ChartAverageIcon} size={14} strokeWidth={2} />}
          text={
            activeDays > 0
              ? `${formatSeconds(totalRangeSeconds / activeDays)} per day on average.`
              : "No data available."
          }
        />
        <NarrativeCard
          label="Active Days"
          icon={<HugeiconsIcon icon={Calendar03Icon} size={14} strokeWidth={2} />}
          text={
            totalDays > 0
              ? `You were active ${activeDays} out of ${totalDays} days.`
              : "No data available."
          }
        />
        <NarrativeCard
          label="Top Languages"
          icon={<HugeiconsIcon icon={SourceCodeIcon} size={14} strokeWidth={2} />}
          text={
            topLanguages.length > 0
              ? `Your top languages were ${joinList(topLanguages)}.`
              : "No language data."
          }
        />
        <NarrativeCard
          label="Top Projects"
          icon={<HugeiconsIcon icon={Folder01Icon} size={14} strokeWidth={2} />}
          text={
            topProjects.length > 0
              ? `Your top projects were ${joinList(topProjects)}.`
              : "No project data."
          }
        />
        <NarrativeCard
          label="Most Active Day"
          icon={<HugeiconsIcon icon={Target01Icon} size={14} strokeWidth={2} />}
          text={
            bestDay
              ? `Your most active day was ${format(parseISO(bestDay.date), "EEE, MMM d")} with ${formatSeconds(bestDay.total_seconds)}.`
              : "No data available."
          }
        />
        {topOS && (
          <NarrativeCard
            label="Operating System"
            icon={<HugeiconsIcon icon={ComputerIcon} size={14} strokeWidth={2} />}
            text={`Your top operating system was ${topOS}.`}
          />
        )}
        {topEditor && (
          <NarrativeCard
            label="Editor"
            icon={<HugeiconsIcon icon={CodeIcon} size={14} strokeWidth={2} />}
            text={`Your top editor was ${topEditor}.`}
          />
        )}
      </div>
    </div>
  )
}

function NarrativeCard({ label, text, icon }: { label: string; text: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="mb-1 flex items-center gap-1.5">
        {icon && <div className="text-muted-foreground">{icon}</div>}
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      <p className="text-sm leading-relaxed">{text}</p>
    </div>
  )
}

function joinList(items: string[]): string {
  if (items.length === 0) return ""
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`
}
