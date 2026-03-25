"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  DashboardSquare01Icon,
  SparklesIcon,
  Target01Icon,
  Settings01Icon,
  Folder01Icon,
} from "@hugeicons/core-free-icons"
import { KronosLogo, KronosLogomark } from "@/components/kronos-logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const NAV_ITEMS = [
  { title: "Dashboard", href: "/dashboard", icon: DashboardSquare01Icon },
  { title: "Projects", href: "/dashboard/projects", icon: Folder01Icon },
  { title: "Insights", href: "/insights", icon: SparklesIcon },
  { title: "Goals", href: "/goals", icon: Target01Icon },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/dashboard" />} tooltip="Kronos" className="[&_svg]:h-auto! [&_svg]:w-auto!">
              <KronosLogo className="max-h-7 text-sidebar-foreground group-data-[collapsible=icon]:hidden" />
              <KronosLogomark className="hidden max-h-7 group-data-[collapsible=icon]:block" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const childNavRoutes = NAV_ITEMS
                  .filter((other) => other !== item && other.href.startsWith(item.href + "/"))
                  .map((other) => other.href)
                const matchesChild = childNavRoutes.some(
                  (childHref) => pathname === childHref || pathname.startsWith(childHref + "/"),
                )
                const isActive = matchesChild
                  ? false
                  : pathname === item.href || pathname.startsWith(item.href + "/")

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                    >
                      <HugeiconsIcon icon={item.icon} size={18} strokeWidth={2} />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={pathname === "/settings"}
              tooltip="Settings"
              render={<Link href="/settings" />}
            >
              <HugeiconsIcon icon={Settings01Icon} size={18} strokeWidth={2} />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
