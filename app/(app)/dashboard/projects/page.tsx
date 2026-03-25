import { wakapiFetch } from "@/lib/wakapi/client"
import { endpoints } from "@/lib/wakapi/endpoints"
import type { WakapiProjectsResponse, WakapiSummariesResponse } from "@/lib/wakapi/types"
import { formatSeconds, aggregateSummaryField } from "@/lib/wakapi/utils"
import { resolveSummaryParams } from "@/lib/wakapi/ranges"
import { RefreshButton } from "@/components/shared/refresh-button"
import { DateRangePicker } from "@/components/shared/date-range-picker"
import { format, parseISO } from "date-fns"
import { ProjectSearch } from "./project-search"
import { DataFetchError } from "@/components/shared/data-fetch-error"
import { Suspense } from "react"

async function fetchProjectsData(preset: string, customStart?: string, customEnd?: string) {
  const summaryParams = resolveSummaryParams(preset, customStart, customEnd)

  const [projects, summaries] = await Promise.allSettled([
    wakapiFetch<WakapiProjectsResponse>(endpoints.projects()),
    wakapiFetch<WakapiSummariesResponse>(endpoints.summaries(summaryParams)),
  ])

  const allFailed =
    projects.status === "rejected" &&
    summaries.status === "rejected"

  return {
    projects: projects.status === "fulfilled" ? projects.value : null,
    summaries: summaries.status === "fulfilled" ? summaries.value : null,
    allFailed,
  }
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; start?: string; end?: string }>
}) {
  const { range: rangePreset, start: customStart, end: customEnd } = await searchParams
  const preset = rangePreset ?? "past_7_days"
  const { projects, summaries, allFailed } = await fetchProjectsData(preset, customStart, customEnd)

  if (allFailed) return <DataFetchError />

  const projectList = projects?.data ?? []
  const projectStats = aggregateSummaryField(summaries?.data ?? [], "projects")
  const statsMap = new Map(
    projectStats.map((p) => [p.name, p]),
  )

  const projectsWithStats = projectList
    .map((project) => {
      const stat = statsMap.get(project.name)
      return {
        name: project.name,
        lastActive: project.last_heartbeat_at,
        totalSeconds: stat?.total_seconds ?? 0,
        percent: stat?.percent ?? 0,
      }
    })
    .sort((a, b) => b.totalSeconds - a.totalSeconds)

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            {projectsWithStats.length} projects tracked
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RefreshButton />
          <Suspense>
            <DateRangePicker defaultPreset="past_7_days" />
          </Suspense>
        </div>
      </div>

      <ProjectSearch
        projects={projectsWithStats.map((p) => ({
          name: p.name,
          lastActive: p.lastActive
            ? format(parseISO(p.lastActive), "MMM d, yyyy")
            : "unknown",
          totalSeconds: p.totalSeconds,
          timeLabel: p.totalSeconds > 0 ? formatSeconds(p.totalSeconds) : undefined,
          percent: p.percent,
        }))}
      />
    </div>
  )
}
