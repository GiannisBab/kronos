"use client"

import { useState, useEffect } from "react"
import { useTheme } from "next-themes"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"

const providerType = (process.env.NEXT_PUBLIC_PROVIDER_TYPE ?? "wakapi").toLowerCase()
const isWakaTime = providerType === "wakatime"
const providerLabel = isWakaTime ? "WakaTime" : "Wakapi"
const displayUrl = isWakaTime
  ? "https://wakatime.com"
  : (process.env.NEXT_PUBLIC_WAKAPI_URL ?? "https://wakapi.dev")

export function SettingsContent() {
  const [testing, setTesting] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  async function testConnection() {
    setTesting(true)
    setStatus("idle")
    try {
      const res = await fetch("/api/wakapi/users/current")
      if (res.ok) {
        setStatus("success")
        toast.success("Connection successful!")
      } else {
        setStatus("error")
        toast.error(`Connection failed: ${res.status}`)
      }
    } catch {
      setStatus("error")
      toast.error("Connection failed: network error")
    } finally {
      setTesting(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{providerLabel} Connection</CardTitle>
          <CardDescription>
            Your {providerLabel} API key is configured via the <code className="rounded bg-muted px-1 py-0.5 text-xs font-mono">WAKAPI_API_KEY</code> environment variable
            in <code className="rounded bg-muted px-1 py-0.5 text-xs font-mono">.env.local</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Button onClick={testConnection} disabled={testing} size="sm">
              {testing ? "Testing..." : "Test Connection"}
            </Button>
            {status === "success" && (
              <Badge className="bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/20">Connected</Badge>
            )}
            {status === "error" && (
              <Badge variant="destructive">Failed</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">About</CardTitle>
          <CardDescription>Kronos is a custom frontend for {providerLabel}.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Provider</span>
            <Badge variant="secondary" className="text-xs">{providerLabel}</Badge>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">API Endpoint</span>
            <span className="font-mono text-xs">{displayUrl}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Theme</span>
            {mounted ? (
              <div className="flex gap-1">
                {(["light", "dark", "system"] as const).map((t) => (
                  <Button
                    key={t}
                    variant={theme === t ? "default" : "outline"}
                    size="sm"
                    className="h-7 px-2.5 text-xs capitalize"
                    onClick={() => setTheme(t)}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            ) : (
              <span className="text-xs">Loading...</span>
            )}
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Sidebar</span>
            <span className="text-xs">Press <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-mono">⌘B</kbd> to toggle</span>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
