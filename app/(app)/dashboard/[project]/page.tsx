import { wakapiFetch } from "@/lib/wakapi/client"
import { endpoints } from "@/lib/wakapi/endpoints"
import type { WakapiSummariesResponse, WakapiAllTimeResponse } from "@/lib/wakapi/types"
import type { WakapiTimeEntry } from "@/lib/wakapi/types"
import { formatSeconds, getSummaryDayDate } from "@/lib/wakapi/utils"
import { resolveSummaryParams, SHORT_RANGE_PRESETS } from "@/lib/wakapi/ranges"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, Clock01Icon, ChartAverageIcon, SparklesIcon, Calendar03Icon } from "@hugeicons/core-free-icons"
import { DateRangePicker } from "@/components/shared/date-range-picker"
import { RefreshButton } from "@/components/shared/refresh-button"
import { StatCard } from "@/components/shared/stat-card"
import { ActivityChart } from "@/components/dashboard/activity-chart"
import { LanguageDonut } from "@/components/dashboard/language-donut"
import { LanguageTrend } from "@/components/charts/language-trend"
import { BreakdownCard } from "@/components/shared/breakdown-card"
import { DataFetchError } from "@/components/shared/data-fetch-error"
import { Suspense } from "react"
import { format, parseISO } from "date-fns"
import { ProjectBreakdownCard } from "./project-breakdown-card"

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ project: string }>
  searchParams: Promise<{ range?: string; start?: string; end?: string }>
}) {
  const { project: projectParam } = await params
  const { range: rangePreset, start: customStart, end: customEnd } = await searchParams
  const projectName = decodeURIComponent(projectParam)

  const preset = rangePreset ?? "past_7_days"
  const isCustom = preset === "custom" && customStart && customEnd
  const isShortRange = SHORT_RANGE_PRESETS.has(preset)
  const summaryParams = {
    ...resolveSummaryParams(preset, customStart, customEnd),
    project: projectName,
  }

  const [summaries, allTime] = await Promise.allSettled([
    wakapiFetch<WakapiSummariesResponse>(endpoints.summaries(summaryParams)),
    wakapiFetch<WakapiAllTimeResponse>(endpoints.allTime(projectName)),
  ])

  const allFailed =
    summaries.status === "rejected" &&
    allTime.status === "rejected"

  if (allFailed) return <DataFetchError />

  const summariesData = summaries.status === "fulfilled" ? summaries.value : null
  const allTimeData = allTime.status === "fulfilled" ? allTime.value : null

  const totalSeconds = summariesData?.cumulative_total?.seconds ?? 0
  const daysWithActivity = (summariesData?.data ?? []).filter(
    (d) => d.grand_total.total_seconds > 0
  ).length
  const dailyAverage = daysWithActivity > 0 ? totalSeconds / daysWithActivity : 0

  let bestDayDate = ""
  let bestDaySeconds = 0
  ;(summariesData?.data ?? []).forEach((day) => {
    if (day.grand_total.total_seconds > bestDaySeconds) {
      bestDaySeconds = day.grand_total.total_seconds
      bestDayDate = getSummaryDayDate(day)
    }
  })

  const languages: Record<string, number> = {}
  const branches: Record<string, number> = {}
  const editors: Record<string, number> = {}
  const operatingSystems: Record<string, number> = {}
  const categories: Record<string, number> = {}
  const entities: Record<string, number> = {}

  ;(summariesData?.data ?? []).forEach((day) => {
    day.languages.forEach((l) => {
      languages[l.name] = (languages[l.name] ?? 0) + l.total_seconds
    })
    day.branches?.forEach((b) => {
      branches[b.name] = (branches[b.name] ?? 0) + b.total_seconds
    })
    day.editors.forEach((e) => {
      editors[e.name] = (editors[e.name] ?? 0) + e.total_seconds
    })
    day.operating_systems.forEach((o) => {
      operatingSystems[o.name] = (operatingSystems[o.name] ?? 0) + o.total_seconds
    })
    day.categories.forEach((c) => {
      categories[c.name] = (categories[c.name] ?? 0) + c.total_seconds
    })
    day.entities?.forEach((e) => {
      entities[e.name] = (entities[e.name] ?? 0) + e.total_seconds
    })
  })

  function toEntries(map: Record<string, number>): WakapiTimeEntry[] {
    const total = Object.values(map).reduce((a, b) => a + b, 0)
    return Object.entries(map)
      .map(([name, secs]) => ({
        name,
        total_seconds: secs,
        percent: total > 0 ? (secs / total) * 100 : 0,
        digital: "",
        text: "",
        hours: 0,
        minutes: 0,
      }))
      .sort((a, b) => b.total_seconds - a.total_seconds)
  }

  const langEntries = toEntries(languages)
  const branchEntries = toEntries(branches)
  const editorEntries = toEntries(editors)
  const osEntries = toEntries(operatingSystems)
  const categoryEntries = toEntries(categories)
  const fileEntries = toEntries(entities)

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" nativeButton={false} render={<Link href="/dashboard/projects" />}>
            <HugeiconsIcon icon={ArrowLeft01Icon} size={18} strokeWidth={2} />
          </Button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">{projectName}</h1>
            <p className="text-sm text-muted-foreground">
              Project overview
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <RefreshButton />
          <Suspense>
            <DateRangePicker defaultPreset="past_7_days" />
          </Suspense>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          title="Total Time"
          value={formatSeconds(totalSeconds)}
          animatedValue={totalSeconds}
          formatValue="seconds"
          subtitle={`${daysWithActivity} active day${daysWithActivity !== 1 ? "s" : ""}`}
          icon={<HugeiconsIcon icon={Clock01Icon} size={16} strokeWidth={2} />}
        />
        <StatCard
          title="Daily Average"
          value={formatSeconds(dailyAverage)}
          animatedValue={dailyAverage}
          formatValue="seconds"
          icon={<HugeiconsIcon icon={ChartAverageIcon} size={16} strokeWidth={2} />}
        />
        <StatCard
          title="All Time"
          value={allTimeData?.data?.text ?? "—"}
          animatedValue={allTimeData?.data?.total_seconds}
          formatValue="seconds"
          icon={<HugeiconsIcon icon={SparklesIcon} size={16} strokeWidth={2} />}
        />
        <StatCard
          title="Best Day"
          value={bestDaySeconds > 0 ? formatSeconds(bestDaySeconds) : "—"}
          animatedValue={bestDaySeconds > 0 ? bestDaySeconds : undefined}
          formatValue="seconds"
          subtitle={bestDayDate ? format(parseISO(bestDayDate), "MMM d, yyyy") : undefined}
          icon={<HugeiconsIcon icon={Calendar03Icon} size={16} strokeWidth={2} />}
        />
      </div>

      {/* Activity chart + Language donut */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityChart
            summaries={summariesData?.data ?? []}
            cumulativeTotalSeconds={totalSeconds}
          />
        </div>
        <LanguageDonut languages={langEntries} />
      </div>

      {/* Language trend (only for multi-day ranges) */}
      {!isShortRange && (summariesData?.data?.length ?? 0) > 1 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Languages
          </h2>
          <LanguageTrend summaries={summariesData?.data ?? []} />
        </div>
      )}

      {/* Breakdowns */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Breakdowns
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <ProjectBreakdownCard
            title="Languages"
            items={langEntries}
            type="language"
          />
          <ProjectBreakdownCard
            title="Files"
            items={fileEntries}
            displayCount={15}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <ProjectBreakdownCard
            title="Branches"
            items={branchEntries}
          />
          <ProjectBreakdownCard
            title="Editors"
            items={editorEntries}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <BreakdownCard title="Operating Systems" items={osEntries} />
          <BreakdownCard title="Categories" items={categoryEntries} />
        </div>
      </div>
    </div>
  )
}
