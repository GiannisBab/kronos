"use client"

import { useCallback, useMemo } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import {
  format,
  subDays,
  subMonths,
  startOfWeek,
  startOfMonth,
  startOfYear,
} from "date-fns"

export type DateRangePreset =
  | "today"
  | "yesterday"
  | "this_week"
  | "this_month"
  | "this_year"
  | "past_7_days"
  | "past_30_days"
  | "past_6_months"
  | "past_12_months"
  | "all_time"
  | "custom"

interface DateRange {
  start: string
  end: string
  label: string
  preset: DateRangePreset
}

const ALL_PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this_week", label: "This Week" },
  { value: "this_month", label: "This Month" },
  { value: "this_year", label: "This Year" },
  { value: "past_7_days", label: "Past 7 Days" },
  { value: "past_30_days", label: "Past 30 Days" },
  { value: "past_6_months", label: "Past 6 Months" },
  { value: "past_12_months", label: "Past 12 Months" },
  { value: "all_time", label: "All Time" },
]

const WAKATIME_EXCLUDED: Set<DateRangePreset> = new Set([
  "this_year",
  "past_6_months",
  "past_12_months",
  "all_time",
])

const isWakaTime = (process.env.NEXT_PUBLIC_PROVIDER_TYPE ?? "wakapi").toLowerCase() === "wakatime"

export const DATE_RANGE_PRESETS = isWakaTime
  ? ALL_PRESETS.filter((p) => !WAKATIME_EXCLUDED.has(p.value))
  : ALL_PRESETS

function resolvePreset(preset: DateRangePreset): { start: Date; end: Date; label: string } {
  const today = new Date()

  switch (preset) {
    case "today":
      return { start: today, end: today, label: "Today" }
    case "yesterday": {
      const d = subDays(today, 1)
      return { start: d, end: d, label: "Yesterday" }
    }
    case "this_week":
      return { start: startOfWeek(today, { weekStartsOn: 1 }), end: today, label: "This Week" }
    case "this_month":
      return { start: startOfMonth(today), end: today, label: "This Month" }
    case "this_year":
      return { start: startOfYear(today), end: today, label: "This Year" }
    case "past_7_days":
      return { start: subDays(today, 6), end: today, label: "Past 7 Days" }
    case "past_30_days":
      return { start: subDays(today, 29), end: today, label: "Past 30 Days" }
    case "past_6_months":
      return { start: subMonths(today, 6), end: today, label: "Past 6 Months" }
    case "past_12_months":
      return { start: subMonths(today, 12), end: today, label: "Past 12 Months" }
    case "all_time":
      return { start: new Date(2000, 0, 1), end: today, label: "All Time" }
    case "custom":
      return { start: today, end: today, label: "Custom" }
  }
}

export function getPresetLabel(preset: string): string {
  const found = DATE_RANGE_PRESETS.find((p) => p.value === preset)
  return found?.label ?? "Custom"
}

export function useDateRange(defaultPreset: DateRangePreset = "past_7_days"): {
  range: DateRange
  setPreset: (preset: DateRangePreset) => void
  setCustomRange: (start: string, end: string) => void
} {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const preset = (searchParams.get("range") as DateRangePreset) || defaultPreset
  const customStart = searchParams.get("start")
  const customEnd = searchParams.get("end")

  const range = useMemo<DateRange>(() => {
    if (preset === "custom" && customStart && customEnd) {
      return {
        start: customStart,
        end: customEnd,
        label: `${customStart} - ${customEnd}`,
        preset: "custom",
      }
    }
    const resolved = resolvePreset(preset)
    return {
      start: format(resolved.start, "yyyy-MM-dd"),
      end: format(resolved.end, "yyyy-MM-dd"),
      label: resolved.label,
      preset,
    }
  }, [preset, customStart, customEnd])

  const setPreset = useCallback(
    (newPreset: DateRangePreset) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("range", newPreset)
      params.delete("start")
      params.delete("end")
      router.push(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [searchParams, router, pathname],
  )

  const setCustomRange = useCallback(
    (start: string, end: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set("range", "custom")
      params.set("start", start)
      params.set("end", end)
      router.push(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [searchParams, router, pathname],
  )

  return { range, setPreset, setCustomRange }
}
