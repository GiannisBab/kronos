export interface WakapiTimeEntry {
  name: string
  total_seconds: number
  percent: number
  digital: string
  text: string
  hours: number
  minutes: number
  seconds?: number
}

export interface WakapiProjectEntry extends WakapiTimeEntry {
  ai_additions?: number
  ai_deletions?: number
  human_additions?: number
  human_deletions?: number
}

export interface WakapiMachineEntry extends WakapiTimeEntry {
  machine_name_id: string
}

export interface WakapiGrandTotal {
  digital: string
  hours: number
  minutes: number
  text: string
  total_seconds: number
  decimal?: string
  ai_additions?: number
  ai_deletions?: number
  human_additions?: number
  human_deletions?: number
}

export interface WakapiDateRange {
  date: string
  start: string
  end: string
  text: string
  timezone: string
}

export interface WakapiSummaryDay {
  grand_total: WakapiGrandTotal
  categories: WakapiTimeEntry[]
  projects: WakapiProjectEntry[]
  languages: WakapiTimeEntry[]
  editors: WakapiTimeEntry[]
  operating_systems: WakapiTimeEntry[]
  dependencies: WakapiTimeEntry[]
  machines: WakapiMachineEntry[]
  branches?: WakapiTimeEntry[]
  entities?: WakapiProjectEntry[]
  range: WakapiDateRange
}

export interface WakapiDailyAverage {
  holidays: number
  days_including_holidays: number
  days_minus_holidays: number
  seconds: number
  text: string
  seconds_including_other_language: number
  text_including_other_language: string
}

export interface WakapiSummariesResponse {
  data: WakapiSummaryDay[]
  cumulative_total: {
    seconds: number
    text: string
    decimal: string
    digital: string
  }
  daily_average: WakapiDailyAverage
  start: string
  end: string
}

export interface WakapiBestDay {
  date: string
  text: string
  total_seconds: number
}

export interface WakapiStatsResponse {
  data: {
    total_seconds: number
    total_seconds_including_other_language: number
    human_readable_total: string
    human_readable_total_including_other_language: string
    daily_average: number
    daily_average_including_other_language: number
    human_readable_daily_average: string
    human_readable_daily_average_including_other_language: string
    ai_additions: number
    ai_deletions: number
    human_additions: number
    human_deletions: number
    categories: WakapiTimeEntry[]
    projects: WakapiTimeEntry[]
    languages: WakapiTimeEntry[]
    editors: WakapiTimeEntry[]
    operating_systems: WakapiTimeEntry[]
    dependencies: WakapiTimeEntry[]
    machines: WakapiMachineEntry[]
    best_day: WakapiBestDay
    range: string
    human_readable_range: string
    holidays: number
    days_including_holidays: number
    days_minus_holidays: number
    status: string
    percent_calculated: number
    is_already_updating: boolean
    is_coding_activity_visible: boolean
    is_up_to_date: boolean
    is_including_today: boolean
    start: string
    end: string
    timezone: string
    timeout: number
    writes_only: boolean
    user_id: string
    username: string
    created_at: string
    modified_at: string
  }
}

export interface WakapiAllTimeResponse {
  data: {
    daily_average: number
    decimal: string
    digital: string
    is_up_to_date: boolean
    percent_calculated: number
    range: {
      end: string
      end_date: string
      end_text: string
      start: string
      start_date: string
      start_text: string
      timezone: string
    }
    text: string
    timeout: number
    total_seconds: number
  }
}

export interface WakapiStatusBarResponse {
  cached_at: string
  has_team_features: boolean
  data: WakapiSummaryDay
}

export interface WakapiProject {
  id: string
  name: string
  repository: string | null
  badge: string | null
  color: string | null
  clients: string[]
  has_public_url: boolean
  human_readable_last_heartbeat_at: string
  last_heartbeat_at: string
  human_readable_first_heartbeat_at?: string
  first_heartbeat_at?: string
  url: string
  urlencoded_name: string
  created_at: string
}

export interface WakapiProjectsResponse {
  data: WakapiProject[]
}

export interface WakapiDuration {
  project: string
  time: number
  duration: number
  ai_additions?: number
  ai_deletions?: number
  human_additions?: number
  human_deletions?: number
}

export interface WakapiDurationsResponse {
  data: WakapiDuration[]
  start: string
  end: string
  timezone: string
}

export interface WakapiGoalChartData {
  actual_seconds: number
  actual_seconds_text: string
  goal_seconds: number
  goal_seconds_text: string
  range: {
    date?: string
    end: string
    start: string
    text: string
    timezone: string
  }
  range_status: "success" | "fail" | "pending" | "ignored"
  range_status_reason: string
}

export interface WakapiGoal {
  average_status: string
  chart_data: WakapiGoalChartData[]
  created_at: string
  cumulative_status: string
  custom_title: string | null
  delta: "day" | "week"
  editors: string[]
  id: string
  ignore_days: string[]
  ignore_zero_days: boolean
  improve_by_percent: number | null
  is_enabled: boolean
  is_inverse: boolean
  is_snoozed: boolean
  languages: string[]
  modified_at: string | null
  projects: string[]
  range_text: string
  seconds: number
  status: string
  title: string
  type: string
}

export interface WakapiGoalsResponse {
  data: WakapiGoal[]
  total: number
  total_pages: number
}

export interface WakapiInsightResponse {
  data: {
    [key: string]: unknown
    range: string
    human_readable_range: string
    status: string
    is_including_today: boolean
    is_up_to_date: boolean
    percent_calculated: number
    start: string
    end: string
    timezone: string
    timeout: number
    writes_only: boolean
    user_id: string
    created_at: string
    modified_at: string
  }
}

export interface WakapiUser {
  id: string
  bio: string | null
  display_name: string
  full_name: string | null
  email: string
  photo: string
  timezone: string
  last_heartbeat_at: string
  last_plugin: string
  last_plugin_name: string
  last_project: string
  last_branch: string
  plan: string
  username: string
  created_at: string
  modified_at: string
}

export interface WakapiUserResponse {
  data: WakapiUser
}

export type InsightType =
  | "weekday"
  | "days"
  | "best_day"
  | "daily_average"
  | "projects"
  | "languages"
  | "editors"
  | "categories"
  | "machines"
  | "operating_systems"

export type StatsRange =
  | "last_7_days"
  | "last_30_days"
  | "last_6_months"
  | "last_year"
  | "all_time"

export type SummaryRange =
  | "Today"
  | "Yesterday"
  | "Last 7 Days"
  | "Last 7 Days from Yesterday"
  | "Last 14 Days"
  | "Last 30 Days"
  | "This Week"
  | "Last Week"
  | "This Month"
  | "Last Month"
  | "This Year"
  | "Last 6 Months"
  | "Last 12 Months"
  | "All Time"
