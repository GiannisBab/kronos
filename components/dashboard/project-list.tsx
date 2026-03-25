import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatSeconds, formatPercent } from "@/lib/wakapi/utils"
import type { WakapiTimeEntry } from "@/lib/wakapi/types"

interface ProjectListProps {
  projects: WakapiTimeEntry[]
}

export function ProjectList({ projects }: ProjectListProps) {
  const top = projects.slice(0, 8)
  const maxSeconds = top[0]?.total_seconds ?? 1

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Projects</CardTitle>
          {projects.length > 8 && (
            <Link
              href="/dashboard/projects"
              className="text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              View all
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="flex flex-col gap-2.5">
          {top.map((project) => (
            <Link
              key={project.name}
              href={`/dashboard/${encodeURIComponent(project.name)}`}
              className="group space-y-1 rounded-md px-1 py-0.5 -mx-1 transition-colors hover:bg-muted/50"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-medium group-hover:text-primary transition-colors">{project.name}</span>
                <span className="ml-2 shrink-0 text-muted-foreground tabular-nums">
                  {formatSeconds(project.total_seconds)}
                  <span className="ml-1.5 text-muted-foreground/60">
                    {formatPercent(project.percent)}
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${(project.total_seconds / maxSeconds) * 100}%` }}
                />
              </div>
            </Link>
          ))}
          {top.length === 0 && (
            <p className="py-4 text-center text-xs text-muted-foreground">
              No project data yet
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
