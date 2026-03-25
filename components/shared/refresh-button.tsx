"use client"

import { useCallback, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowReloadHorizontalIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { revalidateAll } from "@/app/(app)/actions"
import { cn } from "@/lib/utils"

export function RefreshButton() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [spinning, setSpinning] = useState(false)

  const handleClick = useCallback(() => {
    setSpinning(true)
    startTransition(async () => {
      await revalidateAll()
      router.refresh()
    })
    setTimeout(() => setSpinning(false), 600)
  }, [router, startTransition])

  const isAnimating = isPending || spinning

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            onClick={handleClick}
            disabled={isPending}
            aria-label="Refresh data"
          >
            <HugeiconsIcon
              icon={ArrowReloadHorizontalIcon}
              size={14}
              strokeWidth={2}
              className={cn("transition-transform", isAnimating && "animate-spin")}
            />
          </Button>
        }
      />
      <TooltipContent side="bottom">Refresh data</TooltipContent>
    </Tooltip>
  )
}
