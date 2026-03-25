"use client"

import { useEffect, useRef, useTransition } from "react"
import { useRouter } from "next/navigation"
import { revalidateAll } from "@/app/(app)/actions"

const DEBOUNCE_MS = 30_000

export function FocusRefresh() {
  const router = useRouter()
  const lastRefresh = useRef(0)
  const [, startTransition] = useTransition()

  useEffect(() => {
    function doRefresh() {
      const now = Date.now()
      if (now - lastRefresh.current < DEBOUNCE_MS) return
      lastRefresh.current = now
      startTransition(async () => {
        await revalidateAll()
        router.refresh()
      })
    }

    // Refresh on initial mount so the first page load gets fresh data
    doRefresh()

    function handleVisibilityChange() {
      if (document.visibilityState !== "visible") return
      doRefresh()
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [router, startTransition])

  return null
}
