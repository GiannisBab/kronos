import type { InsightType, StatsRange } from "./types"

const USER_PREFIX = "/users/current"

export const endpoints = {
  user: () => `${USER_PREFIX}`,
  summaries: (params: { start?: string; end?: string; range?: string; project?: string }) => {
    const search = new URLSearchParams()
    if (params.range) search.set("range", params.range)
    if (params.start) search.set("start", params.start)
    if (params.end) search.set("end", params.end)
    if (params.project) search.set("project", params.project)
    return `${USER_PREFIX}/summaries?${search.toString()}`
  },
  stats: (range?: StatsRange) =>
    `${USER_PREFIX}/stats${range ? `/${range}` : ""}`,
  allTime: (project?: string) => {
    const search = new URLSearchParams()
    if (project) search.set("project", project)
    const qs = search.toString()
    return `${USER_PREFIX}/all_time_since_today${qs ? `?${qs}` : ""}`
  },
  statusBar: () => `${USER_PREFIX}/status_bar/today`,
  projects: (q?: string) => {
    const search = new URLSearchParams()
    if (q) search.set("q", q)
    const qs = search.toString()
    return `${USER_PREFIX}/projects${qs ? `?${qs}` : ""}`
  },
  durations: (params: { date: string; project?: string }) => {
    const search = new URLSearchParams()
    search.set("date", params.date)
    if (params.project) search.set("project", params.project)
    return `${USER_PREFIX}/durations?${search.toString()}`
  },
  goals: () => `${USER_PREFIX}/goals`,
  insights: (type: InsightType, range: string) =>
    `${USER_PREFIX}/insights/${type}/${range}`,
}
