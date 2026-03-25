import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatSeconds, formatPercent, getChartColor } from "@/lib/wakapi/utils"

interface BreakdownItem {
  name: string
  total_seconds: number
  percent: number
}

interface BreakdownCardProps {
  title: string
  items: BreakdownItem[]
}

export function BreakdownCard({ title, items }: BreakdownCardProps) {
  const maxSeconds = items[0]?.total_seconds ?? 1

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="space-y-2.5">
          {items.map((item, i) => (
            <div key={item.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: getChartColor(i) }}
                  />
                  <span className="truncate font-medium">{item.name}</span>
                </div>
                <span className="ml-2 shrink-0 text-muted-foreground tabular-nums">
                  {formatSeconds(item.total_seconds)}
                  <span className="ml-1.5 text-muted-foreground/60">
                    {formatPercent(item.percent)}
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(item.total_seconds / maxSeconds) * 100}%`,
                    backgroundColor: getChartColor(i),
                  }}
                />
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <p className="py-4 text-center text-xs text-muted-foreground">No data</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
