import Link from "next/link"
import { wakapiFetch } from "@/lib/wakapi/client"
import { endpoints } from "@/lib/wakapi/endpoints"
import type {
  WakapiAllTimeResponse,
  WakapiSummariesResponse,
  WakapiProjectsResponse,
} from "@/lib/wakapi/types"
import { resolveSummaryParams, SHORT_RANGE_PRESETS } from "@/lib/wakapi/ranges"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { ActivityChart } from "@/components/dashboard/activity-chart"
import { LanguageDonut } from "@/components/dashboard/language-donut"
import { ProjectList } from "@/components/dashboard/project-list"
import { EditorBar } from "@/components/dashboard/editor-bar"
import { LanguageTrend } from "@/components/charts/language-trend"
import { EditorTrend } from "@/components/charts/editor-trend"
import { BreakdownCard } from "@/components/shared/breakdown-card"
import { DateRangePicker } from "@/components/shared/date-range-picker"
import { RefreshButton } from "@/components/shared/refresh-button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getTimeOfDay, formatSeconds, formatPercent, getLanguageColor, aggregateSummaryField, getSummaryDayDate } from "@/lib/wakapi/utils"
import { format, parseISO } from "date-fns"
import { DataFetchError } from "@/components/shared/data-fetch-error"
import { Suspense } from "react"

async function fetchDashboardData(preset: string, customStart?: string, customEnd?: string) {
  const summaryParams = resolveSummaryParams(preset, customStart, customEnd)
  const isShortRange = SHORT_RANGE_PRESETS.has(preset)

  const fetches = [
    wakapiFetch<WakapiSummariesResponse>(endpoints.summaries({ range: "Today" })),
    wakapiFetch<WakapiAllTimeResponse>(endpoints.allTime()),
    wakapiFetch<WakapiSummariesResponse>(endpoints.summaries(summaryParams)),
    isShortRange
      ? Promise.resolve(null)
      : wakapiFetch<WakapiProjectsResponse>(endpoints.projects()),
    wakapiFetch<WakapiSummariesResponse>(endpoints.summaries({ range: "Yesterday" })),
  ] as const

  const [todaySummary, allTime, summaries, projects, yesterdaySummary] = await Promise.allSettled(fetches)

  const allFailed =
    todaySummary.status === "rejected" &&
    allTime.status === "rejected" &&
    summaries.status === "rejected"

  return {
    todaySeconds: todaySummary.status === "fulfilled"
      ? todaySummary.value.cumulative_total?.seconds ?? 0
      : 0,
    yesterdaySeconds: yesterdaySummary.status === "fulfilled"
      ? yesterdaySummary.value.cumulative_total?.seconds ?? 0
      : null,
    allTime: allTime.status === "fulfilled" ? allTime.value : null,
    summaries: summaries.status === "fulfilled" ? summaries.value : null,
    projects: projects.status === "fulfilled" ? projects.value : null,
    isShortRange,
    allFailed,
  }
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; start?: string; end?: string }>
}) {
  const { range: rangePreset, start: customStart, end: customEnd } = await searchParams
  const preset = rangePreset ?? "past_7_days"
  const { todaySeconds, yesterdaySeconds, allTime, summaries, projects, isShortRange, allFailed } =
    await fetchDashboardData(preset, customStart, customEnd)

  if (allFailed) return <DataFetchError />

  const greeting = `Good ${getTimeOfDay()}`
  const summaryDays = summaries?.data ?? []

  const languages = aggregateSummaryField(summaryDays, "languages")
  const editors = aggregateSummaryField(summaryDays, "editors")
  const operatingSystems = aggregateSummaryField(summaryDays, "operating_systems")
  const categories = aggregateSummaryField(summaryDays, "categories")
  const projectStats = aggregateSummaryField(summaryDays, "projects")

  const activeDays = summaryDays.filter((d) => d.grand_total.total_seconds > 0).length
  const totalRangeSeconds = summaries?.cumulative_total?.seconds ?? 0
  const dailyAverage = activeDays > 0 ? totalRangeSeconds / activeDays : 0

  let bestDayDate = ""
  let bestDaySeconds = 0
  summaryDays.forEach((day) => {
    if (day.grand_total.total_seconds > bestDaySeconds) {
      bestDaySeconds = day.grand_total.total_seconds
      bestDayDate = getSummaryDayDate(day)
    }
  })

  const projectList = projects?.data ?? []
  const statsMap = new Map(
    projectStats.map((p) => [p.name, p])
  )
  const sortedProjects = [...projectList].sort((a, b) => {
    const aTime = statsMap.get(a.name)?.total_seconds ?? 0
    const bTime = statsMap.get(b.name)?.total_seconds ?? 0
    return bTime - aTime
  })

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{greeting}</h1>
          <p className="text-sm text-muted-foreground">
            Here&apos;s your coding activity overview.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RefreshButton />
          <Suspense>
            <DateRangePicker defaultPreset="past_7_days" />
          </Suspense>
        </div>
      </div>

      <StatsCards
        todaySeconds={todaySeconds}
        yesterdaySeconds={yesterdaySeconds}
        dailyAverage={dailyAverage}
        allTimeDailyAverage={allTime?.data?.daily_average ?? null}
        bestDay={bestDaySeconds > 0 ? { date: bestDayDate, total_seconds: bestDaySeconds } : null}
        allTime={allTime}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityChart
            summaries={summaries?.data ?? []}
            cumulativeTotalSeconds={summaries?.cumulative_total?.seconds}
          />
        </div>
        <LanguageDonut languages={languages} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ProjectList projects={projectStats} />
        <EditorBar editors={editors} operatingSystems={operatingSystems} />
      </div>

      {!isShortRange && (
        <>
          {/* Language trend + full breakdown */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Languages
            </h2>
            <LanguageTrend summaries={summaries?.data ?? []} />
            <LanguageBreakdown languages={languages} />
          </div>

          {/* Editor & Environment */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Editors & Environment
            </h2>
            <EditorTrend summaries={summaries?.data ?? []} />
            <div className="grid gap-4 lg:grid-cols-3">
              <BreakdownCard title="Editors" items={editors} />
              <BreakdownCard title="Operating Systems" items={operatingSystems} />
              <BreakdownCard title="Categories" items={categories} />
            </div>
          </div>

          {/* Projects grid */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Projects
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sortedProjects.map((project) => {
                const stat = statsMap.get(project.name)
                return (
                  <Link
                    key={project.id}
                    href={`/dashboard/${encodeURIComponent(project.name)}`}
                  >
                    <Card className="gap-0 py-4 transition-colors hover:bg-muted/40">
                      <CardContent className="px-4 pb-0">
                        <div className="flex items-start justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                              {project.name}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              Last active{" "}
                              {project.last_heartbeat_at
                                ? format(
                                    parseISO(project.last_heartbeat_at),
                                    "MMM d, yyyy"
                                  )
                                : "unknown"}
                            </p>
                          </div>
                          {stat && (
                            <Badge
                              variant="secondary"
                              className="ml-2 shrink-0 tabular-nums"
                            >
                              {formatSeconds(stat.total_seconds)}
                            </Badge>
                          )}
                        </div>
                        {stat && (
                          <div className="mt-2">
                            <div className="h-1 w-full rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{
                                  width: `${Math.min(stat.percent, 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
            {sortedProjects.length === 0 && (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No projects found. Start coding to see your projects here.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function LanguageBreakdown({ languages }: { languages: { name: string; total_seconds: number; percent: number }[] }) {
  const maxSeconds = languages[0]?.total_seconds ?? 1

  return (
    <Card>
      <CardContent className="py-4">
        <div className="space-y-3">
          {languages.map((lang) => (
            <div key={lang.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: getLanguageColor(lang.name) }}
                  />
                  <span className="font-medium">{lang.name}</span>
                </div>
                <span className="text-muted-foreground tabular-nums">
                  {formatSeconds(lang.total_seconds)}
                  <span className="ml-1.5 text-muted-foreground/60">
                    {formatPercent(lang.percent)}
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(lang.total_seconds / maxSeconds) * 100}%`,
                    backgroundColor: getLanguageColor(lang.name),
                  }}
                />
              </div>
            </div>
          ))}
          {languages.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No language data available.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
