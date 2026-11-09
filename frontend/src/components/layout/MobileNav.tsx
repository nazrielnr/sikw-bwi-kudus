import { Link, useLocation } from "react-router-dom"
import {
  BanknoteIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  HandCoinsIcon,
  LandmarkIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  MenuIcon,
} from "lucide-react"
import { useAuth } from "@/auth/auth-context"
import { visibleNav } from "@/components/layout/nav"
import { useSidebar } from "@/components/ui/sidebar"
import { usePendingApprovals } from "@/hooks/use-pending-approvals"
import { cn } from "@/lib/utils"

interface Tab {
  url: string
  label: string
  icon: LucideIcon
  /** Extra path prefix that also counts as active. */
  match?: string
}

// Ordered by priority; the first four the current role may open are shown.
const TABS: Tab[] = [
  { url: "/", label: "Beranda", icon: LayoutDashboardIcon },
  { url: "/penerimaan", label: "Penerimaan", icon: HandCoinsIcon },
  { url: "/pengeluaran", label: "Pengeluaran", icon: BanknoteIcon },
  { url: "/persetujuan", label: "Persetujuan", icon: ClipboardCheckIcon },
  { url: "/assets", label: "Aset", icon: LandmarkIcon },
  { url: "/reports/financial-position", label: "Laporan", icon: FileTextIcon, match: "/reports" },
]

function isActive(tab: Tab, pathname: string) {
  if (tab.url === "/") return pathname === "/"
  const prefix = tab.match ?? tab.url
  return pathname === prefix || pathname.startsWith(prefix + "/")
}

/** Bottom tab bar for phones (PWA style). The "Menu" tab opens the full sidebar. */
export function MobileNav() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const pending = usePendingApprovals()
  if (!user) return null

  const allowed = new Set(
    visibleNav(user.role).flatMap((s) => (s.leaf ? [s.leaf.url] : (s.items ?? []).map((i) => i.url))),
  )
  const tabs = TABS.filter((t) => allowed.has(t.url)).slice(0, 4)

  const itemClass =
    "relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium outline-none transition-colors focus-visible:bg-accent"

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden print:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = isActive(tab, pathname)
          return (
            <li key={tab.url}>
              <Link
                to={tab.url}
                aria-current={active ? "page" : undefined}
                className={cn(itemClass, active ? "text-primary" : "text-muted-foreground")}
              >
                {active ? <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" /> : null}
                <span className="relative">
                  <tab.icon className="size-5" />
                  {tab.url === "/persetujuan" && pending > 0 ? (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground">
                      {pending > 9 ? "9+" : pending}
                    </span>
                  ) : null}
                </span>
                <span className="max-w-full truncate">{tab.label}</span>
              </Link>
            </li>
          )
        })}
        <li className={cn(tabs.length < 4 && "col-start-5")}>
          <button
            type="button"
            onClick={() => setOpenMobile(true)}
            className={cn(itemClass, "w-full text-muted-foreground")}
          >
            <MenuIcon className="size-5" />
            <span>Menu</span>
          </button>
        </li>
      </ul>
    </nav>
  )
}
