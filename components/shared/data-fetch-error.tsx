"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export function DataFetchError() {
  const router = useRouter()

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-4">
      <div className="text-center">
        <h2 className="text-lg font-semibold">Unable to load data</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Could not reach your coding stats provider. Check your API key and
          server URL, then try again.
        </p>
      </div>
      <Button onClick={() => router.refresh()} size="sm">
        Try again
      </Button>
    </div>
  )
}
