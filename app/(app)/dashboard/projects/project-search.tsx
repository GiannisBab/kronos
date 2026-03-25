"use client"

import { useState } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface ProjectItem {
  name: string
  lastActive: string
  totalSeconds: number
  timeLabel?: string
  percent: number
}

interface ProjectSearchProps {
  projects: ProjectItem[]
}

export function ProjectSearch({ projects }: ProjectSearchProps) {
  const [query, setQuery] = useState("")

  const filtered = query
    ? projects.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase()),
      )
    : projects

  return (
    <div className="space-y-4">
      <Input
        placeholder="Search projects..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="max-w-sm"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project) => (
          <Link
            key={project.name}
            href={`/dashboard/${encodeURIComponent(project.name)}`}
          >
            <Card className="gap-0 py-4 transition-colors hover:bg-muted/40">
              <CardContent className="px-4 pb-0">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {project.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Last active {project.lastActive}
                    </p>
                  </div>
                  {project.timeLabel && (
                    <Badge
                      variant="secondary"
                      className="ml-2 shrink-0 tabular-nums"
                    >
                      {project.timeLabel}
                    </Badge>
                  )}
                </div>
                {project.totalSeconds > 0 && (
                  <div className="mt-2">
                    <div className="h-1 w-full rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.min(project.percent, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center text-sm text-muted-foreground">
          {query
            ? `No projects matching "${query}"`
            : "No projects found. Start coding to see your projects here."}
        </div>
      )}
    </div>
  )
}
