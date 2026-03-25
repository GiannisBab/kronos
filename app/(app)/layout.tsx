import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { FocusRefresh } from "@/components/shared/focus-refresh"
import { AuthWarningBanner } from "@/components/shared/auth-warning-banner"
import { isAuthEnabled } from "@/lib/auth"

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AuthWarningBanner authEnabled={isAuthEnabled()} />
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
        </header>
        <main className="flex-1 overflow-auto">{children}</main>
      </SidebarInset>
      <FocusRefresh />
    </SidebarProvider>
  )
}
