import { format, subDays, subMonths, startOfYear } from "date-fns"
import type { StatsRange } from "./types"
import { getProviderType } from "./client"

const SUMMARY_RANGE_STRINGS: Record<string, string> = {
  today: "Today",
  yesterday: "Yesterday",
  this_week: "This Week",
  this_month: "This Month",
  this_year: "This Year",
  past_7_days: "Last 7 Days",
  past_30_days: "Last 30 Days",
  past_6_months: "Last 6 Months",
  past_12_months: "Last 12 Months",
  all_time: "All Time",
}

const WAKATIME_SUPPORTED_RANGES = new Set([
  "today",
  "yesterday",
  "this_week",
  "this_month",
  "past_7_days",
  "past_30_days",
])

function presetToDateRange(preset: string): { start: string; end: string } {
  const today = new Date()
  const fmt = (d: Date) => format(d, "yyyy-MM-dd")

  switch (preset) {
    case "this_year":
      return { start: fmt(startOfYear(today)), end: fmt(today) }
    case "past_6_months":
      return { start: fmt(subMonths(today, 6)), end: fmt(today) }
    case "past_12_months":
      return { start: fmt(subMonths(today, 12)), end: fmt(today) }
    case "all_time":
      return { start: "2000-01-01", end: fmt(today) }
    default:
      return { start: fmt(subDays(today, 6)), end: fmt(today) }
  }
}

/**
 * Resolves a UI preset into summaries endpoint params.
 *
 * WakaTime's summaries endpoint only accepts a subset of range strings
 * (Today, Yesterday, Last 7/14/30 Days, This/Last Week/Month).
 * For presets WakaTime doesn't support, we fall back to explicit
 * start/end dates. Wakapi accepts all range strings.
 */
export function resolveSummaryParams(
  preset: string,
  customStart?: string,
  customEnd?: string,
): { range?: string; start?: string; end?: string } {
  if (preset === "custom" && customStart && customEnd) {
    return { start: customStart, end: customEnd }
  }

  const rangeString = SUMMARY_RANGE_STRINGS[preset]
  if (!rangeString) {
    return { range: "Last 7 Days" }
  }

  if (getProviderType() === "wakatime" && !WAKATIME_SUPPORTED_RANGES.has(preset)) {
    return presetToDateRange(preset)
  }

  return { range: rangeString }
}

export const PRESET_TO_STATS_RANGE: Record<string, StatsRange> = {
  today: "last_7_days",
  yesterday: "last_7_days",
  this_week: "last_7_days",
  this_month: "last_30_days",
  this_year: "last_year",
  past_7_days: "last_7_days",
  past_30_days: "last_30_days",
  past_6_months: "last_6_months",
  past_12_months: "last_year",
  all_time: "all_time",
}

export const SHORT_RANGE_PRESETS = new Set(["today", "yesterday"])
