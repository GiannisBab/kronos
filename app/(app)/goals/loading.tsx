import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export default function GoalsLoading() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="size-9 rounded-md" />
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-lg border bg-card px-4 py-3">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="mt-2 h-6 w-14" />
          </div>
        ))}
      </div>

      {/* Goal cards */}
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} className="gap-0 overflow-hidden py-0">
            <Skeleton className="h-1 w-full rounded-none" />
            <CardContent className="px-5 pb-5 pt-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>

              {/* Progress section */}
              <div className="mt-4 flex items-center gap-5">
                <Skeleton className="size-[72px] shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-6 w-28" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>

              {/* Stats grid */}
              <div className="mt-4 rounded-lg bg-muted/50 px-3 py-2.5">
                <div className="grid grid-cols-3 gap-3">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <div key={j} className="flex flex-col items-center gap-1">
                      <Skeleton className="h-3 w-12" />
                      <Skeleton className="h-3.5 w-10" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity grid */}
              <div className="mt-4">
                <Skeleton className="mb-1.5 h-3 w-20" />
                <div className="flex gap-[3px]">
                  {Array.from({ length: 21 }).map((_, j) => (
                    <Skeleton key={j} className="h-[22px] flex-1 rounded-sm" />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
