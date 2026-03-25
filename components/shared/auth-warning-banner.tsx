"use client"

import { useEffect, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

const STORAGE_KEY = "auth-warning-dismissed"

export function AuthWarningBanner({ authEnabled }: { authEnabled: boolean }) {
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    setDismissed(localStorage.getItem(STORAGE_KEY) === "true")
  }, [])

  if (authEnabled || dismissed) return null

  function handleDismiss() {
    localStorage.setItem(STORAGE_KEY, "true")
    setDismissed(true)
  }

  return (
    <div className="flex items-center gap-2 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-sm text-amber-700 dark:text-amber-400">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="size-4 shrink-0"
      >
        <path
          fillRule="evenodd"
          d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.345 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z"
          clipRule="evenodd"
        />
      </svg>
      <span className="flex-1">
        Authentication is disabled. Set <code className="rounded bg-amber-500/20 px-1 py-0.5 font-mono text-xs">AUTH_PASSWORD</code> to secure your dashboard.
      </span>
      <button
        onClick={handleDismiss}
        className="shrink-0 rounded p-0.5 transition-colors hover:bg-amber-500/20"
        aria-label="Dismiss warning"
      >
        <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
      </button>
    </div>
  )
}
