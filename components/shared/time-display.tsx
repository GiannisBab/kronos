import { formatSeconds, formatSecondsCompact } from "@/lib/wakapi/utils"
import { cn } from "@/lib/utils"

interface TimeDisplayProps {
  seconds: number
  compact?: boolean
  className?: string
}

export function TimeDisplay({ seconds, compact = false, className }: TimeDisplayProps) {
  const formatted = compact ? formatSecondsCompact(seconds) : formatSeconds(seconds)
  return <span className={cn("tabular-nums", className)}>{formatted}</span>
}
