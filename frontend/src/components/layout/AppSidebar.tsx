import { Link, useLocation } from "react-router-dom"
import { ChevronsUpDownIcon } from "lucide-react"
import { useAuth } from "@/auth/auth-context"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { usePendingApprovals } from "@/hooks/use-pending-approvals"
import { roleLabel } from "@/components/layout/Header"
import { visibleNav, type NavLeaf } from "@/components/layout/nav"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

function isActive(pathname: string, url: string) {
  return url === "/" ? pathname === "/" : pathname === url || pathname.startsWith(url + "/")
}

function Items({ items }: { items: NavLeaf[] }) {
  const { pathname } = useLocation()
  const pending = usePendingApprovals()
  return (
    <SidebarGroupContent>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton
              render={<Link to={item.url} />}
              isActive={isActive(pathname, item.url)}
              tooltip={item.title}
            >
              <item.icon />
              <span>{item.title}</span>
            </SidebarMenuButton>
            {item.url === "/persetujuan" && pending > 0 ? (
              <SidebarMenuBadge>{pending > 99 ? "99+" : pending}</SidebarMenuBadge>
            ) : null}
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroupContent>
  )
}

export function AppSidebar() {
  const { user } = useAuth()
  if (!user) return null

  const groups = visibleNav(user.role).map((s) => ({ label: s.label, items: s.items ?? [] }))

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="px-3 pt-4 pb-2">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl p-1.5 outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:p-0"
        >
          <img
            src="/logo-waksya.png"
            alt="Logo WAKSYA.ID"
            className="size-11 shrink-0 rounded-xl bg-white p-1 shadow-sm ring-1 ring-black/5 object-contain group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:p-0.5"
          />
          <div className="flex min-w-0 flex-col gap-0.5 group-data-[collapsible=icon]:hidden">
            <span className="truncate text-[15px] leading-none font-semibold tracking-tight text-sidebar-accent-foreground">
              WAKSYA<span className="text-[#ec8fa8]">.ID</span>
            </span>
            <span className="truncate text-[11px] leading-none font-medium text-sidebar-foreground/60">
              Wakaf Syariah Terintegrasi
            </span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent className="pt-2">
        {groups.map((g, idx) => (
          <SidebarGroup
            key={g.label}
            className={idx > 0 ? "border-t border-sidebar-border/60 pt-3" : undefined}
          >
            <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
            <Items items={g.items} />
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="p-3">
        <Link
          to="/settings"
          title={user.name}
          className="flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-2 outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0"
        >
          <Avatar>
            <AvatarFallback className="bg-sidebar-primary font-semibold text-sidebar-primary-foreground">
              {user.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() ?? "")
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm leading-tight font-medium">{user.name}</span>
            <span className="truncate text-[11px] leading-tight text-sidebar-foreground/60">
              {roleLabel(user.role)}
            </span>
          </div>
          <ChevronsUpDownIcon className="size-4 shrink-0 text-sidebar-foreground/50 group-data-[collapsible=icon]:hidden" />
        </Link>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
