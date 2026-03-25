"use client"

import { useEffect, useRef, useCallback } from "react"
import { useSpring, useTransform, motion, useReducedMotion } from "framer-motion"
import { formatSeconds } from "@/lib/wakapi/utils"

type FormatMode = "seconds" | "percent" | ((value: number) => string)

interface AnimatedNumberProps {
  /** The target value to animate to */
  value: number
  /** How to format the number: "seconds" for time display, "percent" for %, or a function (client components only) */
  format: FormatMode
  /** Animation duration in seconds */
  duration?: number
  /** Optional className for the wrapper span */
  className?: string
  /** Stable key used to cache the value across navigations (e.g. "dashboard-total-time"). When omitted, always animates from 0. */
  cacheKey?: string
}

const CACHE_PREFIX = "animated-number:"

function getCachedValue(key: string | undefined): number | null {
  if (!key) return null
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key)
    return raw !== null ? Number(raw) : null
  } catch {
    return null
  }
}

function setCachedValue(key: string | undefined, value: number) {
  if (!key) return
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, String(value))
  } catch {
    // sessionStorage unavailable (SSR / private browsing quota)
  }
}

function resolveFormatter(mode: FormatMode): (value: number) => string {
  if (typeof mode === "function") return mode
  if (mode === "seconds") return formatSeconds
  if (mode === "percent") return (v: number) => `${v}%`
  return String
}

export function AnimatedNumber({
  value,
  format,
  duration = 1,
  className,
  cacheKey,
}: AnimatedNumberProps) {
  const prefersReducedMotion = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const formatter = useCallback(resolveFormatter(format), [format])

  const cached = useRef(getCachedValue(cacheKey))
  const initialValue = cached.current ?? 0
  const shouldSkip = cached.current === value

  const spring = useSpring(initialValue, {
    duration: prefersReducedMotion || shouldSkip ? 0 : duration * 1000,
    bounce: 0,
  })

  const display = useTransform(spring, (latest) => formatter(Math.floor(latest)))

  useEffect(() => {
    spring.set(value)
    setCachedValue(cacheKey, value)
  }, [spring, value, cacheKey])

  return <motion.span ref={ref} className={className}>{display}</motion.span>
}
