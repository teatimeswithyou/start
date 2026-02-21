'use client'

import { NavUser } from '@/components/web/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { LucideBookmark, LucideImport, LucideCompass } from 'lucide-react'
import { Link, linkOptions } from '@tanstack/react-router'
import { NavPrimary } from './nav-primary'
import type { NavPrimaryProps, NavUserProps } from '@/lib/types'

const navItems: NavPrimaryProps['items'] = linkOptions([
  {
    title: 'Items',
    icon: LucideBookmark,
    to: '/dashboard/items',
    activeOptions: {
      exact: false,
    },
  },
  {
    title: 'Import',
    icon: LucideImport,
    to: '/dashboard/import',
    activeOptions: {
      exact: false,
    },
  },
  {
    title: 'Discover',
    icon: LucideCompass,
    to: '/dashboard/discover',
    activeOptions: {
      exact: false,
    },
  },
])

export const AppSidebar = ({ user }: NavUserProps) => {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/dashboard" className="flex flex-items-center gap-3">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <LucideBookmark className="size-4" />
                </div>
                <div className="grid flex-1 test-left text-sm leading-tight">
                  <span className="font-medium">Recall</span>
                  <span className="text-xs">Your AI Knowledge base</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavPrimary items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
