import { Fragment } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  BellIcon,
  ChevronDownIcon,
  LogOutIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useMutation } from "@tanstack/react-query"
import { useTheme } from "next-themes"
import { toast } from "sonner"
import { useAuth } from "@/auth/auth-context"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { NAV } from "@/components/layout/nav"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { usePendingApprovals } from "@/hooks/use-pending-approvals"
import { authApi } from "@/services/api"
import type { Role } from "@/types"

const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrator",
  bendahara: "Bendahara",
  pengelola_aset: "Pengelola Aset",
  pemeriksa: "Pemeriksa",
  pimpinan: "Pimpinan",
}

export const roleLabel = (role: Role) => ROLE_LABELS[role] ?? role

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

const circleBtn =
  "relative flex size-10 shrink-0 items-center justify-center rounded-full border bg-card text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"

interface Crumb {
  label: string
  url?: string
}

const SECTIONS = NAV.map((s) => ({ label: s.label, isGroup: !s.leaf, leaves: s.leaf ? [s.leaf] : (s.items ?? []) }))

/** Builds "Section › Page › Detail" from the current path using the shared nav config. */
function useBreadcrumbs(): Crumb[] {
  const { pathname } = useLocation()
  if (pathname === "/") return [{ label: "Dashboard" }]

  if (pathname.startsWith("/transactions/")) {
    return [{ label: "Transaksi" }, { label: "Detail Transaksi" }]
  }

  let best: { section: (typeof SECTIONS)[number]; leaf: (typeof ALL_LEAF_LIST)[number] } | null = null
  for (const section of SECTIONS) {
    for (const leaf of section.leaves) {
      if (leaf.url === "/") continue
      if (pathname === leaf.url || pathname.startsWith(leaf.url + "/")) {
        if (!best || leaf.url.length > best.leaf.url.length) best = { section, leaf }
      }
    }
  }
  if (!best) return [{ label: "Halaman" }]

  const rest = pathname.slice(best.leaf.url.length).split("/").filter(Boolean)
  const crumbs: Crumb[] = []
  if (best.section.isGroup) crumbs.push({ label: best.section.label })
  crumbs.push({ label: best.leaf.title, url: rest.length ? best.leaf.url : undefined })

  if (rest[0] === "new") {
    crumbs.push({ label: "Tambah Baru" })
  } else if (rest.length) {
    const detailUrl = `${best.leaf.url}/${rest[0]}`
    crumbs.push({ label: "Detail", url: rest[1] ? detailUrl : undefined })
    if (rest[1] === "edit") crumbs.push({ label: "Ubah" })
  }
  return crumbs
}

const ALL_LEAF_LIST = NAV.flatMap((s) => (s.leaf ? [s.leaf] : (s.items ?? [])))

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme !== "light"
  return (
    <button
      type="button"
      aria-label={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      className={circleBtn}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <SunIcon className="size-[18px]" /> : <MoonIcon className="size-[18px]" />}
    </button>
  )
}

function ApprovalBell() {
  const { user } = useAuth()
  const pending = usePendingApprovals()
  if (!user || !["admin", "pemeriksa", "pimpinan", "bendahara"].includes(user.role)) return null
  return (
    <Link
      to="/persetujuan"
      className={circleBtn}
      aria-label={pending > 0 ? `${pending} transaksi menunggu persetujuan` : "Persetujuan transaksi"}
    >
      <BellIcon className="size-[18px]" />
      {pending > 0 ? (
        <span className="absolute top-2 right-2.5 size-2 rounded-full bg-primary ring-2 ring-background" />
      ) : null}
    </Link>
  )
}

export function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const crumbs = useBreadcrumbs()

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: async () => {
      await logout()
      toast.success("Berhasil keluar")
      navigate("/login", { replace: true })
    },
    onError: async () => {
      // Session cookie is cleared locally regardless.
      await logout()
      navigate("/login", { replace: true })
    },
  })

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 rounded-t-xl border-b bg-background/75 px-4 backdrop-blur-xl md:px-6">
      <div className="flex w-full items-center gap-2">
        <SidebarTrigger className="-ml-1.5 size-8 text-muted-foreground hover:text-foreground" />
        <Separator orientation="vertical" className="mx-1 data-vertical:h-4 data-vertical:self-center" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap">
            <BreadcrumbItem className="hidden md:inline-flex">
              <BreadcrumbLink render={<Link to="/" />}>WAKSYA.ID</BreadcrumbLink>
            </BreadcrumbItem>
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1
              return (
                <Fragment key={`${c.label}-${i}`}>
                  <BreadcrumbSeparator className={last ? "hidden md:block" : "hidden md:block"} />
                  <BreadcrumbItem className={last ? "min-w-0" : "hidden md:inline-flex"}>
                    {last ? (
                      <BreadcrumbPage className="truncate font-medium">{c.label}</BreadcrumbPage>
                    ) : c.url ? (
                      <BreadcrumbLink render={<Link to={c.url} />}>{c.label}</BreadcrumbLink>
                    ) : (
                      <span className="text-muted-foreground">{c.label}</span>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              )
            })}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <ApprovalBell />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="flex h-10 items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-br from-primary to-[color-mix(in_oklch,var(--primary),black_25%)] font-semibold text-primary-foreground">
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <ChevronDownIcon className="size-4 text-muted-foreground" />
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-60 rounded-xl p-1.5">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">{user.name}</span>
                      <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
                      <span className="mt-1 w-fit rounded-md bg-gold/20 px-2 py-0.5 text-[11px] font-semibold text-[oklch(0.45_0.09_80)] dark:text-gold">
                        {roleLabel(user.role)}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link to="/settings" />} className="rounded-lg py-2">
                  <SettingsIcon />
                  Profil &amp; Kata Sandi
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  className="rounded-lg py-2"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                >
                  {logoutMutation.isPending ? <TriangleAlertIcon /> : <LogOutIcon />}
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>
    </header>
  )
}
