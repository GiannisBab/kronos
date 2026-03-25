"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { AnimatedNumber } from "@/components/shared/animated-number"

interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  icon?: React.ReactNode
  className?: string
  trend?: { value: string; positive: boolean }
  /** Raw numeric value to animate (e.g. total seconds). When provided with formatValue, the number animates on mount. */
  animatedValue?: number
  /** Format mode for the animated value: "seconds" for time, "percent" for %. */
  formatValue?: "seconds" | "percent"
  /** Stable key to cache the animated value across navigations. */
  cacheKey?: string
}

export function StatCard({ title, value, subtitle, icon, className, trend, animatedValue, formatValue, cacheKey }: StatCardProps) {
  return (
    <Card className={cn("gap-0 py-4", className)}>
      <CardContent className="px-4 pb-0">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          {icon && <div className="text-muted-foreground">{icon}</div>}
        </div>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {animatedValue != null && formatValue ? (
            <AnimatedNumber value={animatedValue} format={formatValue} cacheKey={cacheKey} />
          ) : (
            value
          )}
        </p>
        {(subtitle || trend) && (
          <div className="mt-0.5 flex items-center gap-1.5 text-xs">
            {subtitle && (
              <span className="text-muted-foreground">{subtitle}</span>
            )}
            {trend && (
              <span
                className={cn(
                  "font-medium",
                  trend.positive ? "text-emerald-500" : "text-red-500"
                )}
              >
                {trend.value}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
