import { useState } from "react"
import { matchPath, useLocation, type Location } from "react-router-dom"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { PrintHeader } from "@/components/shared/PrintHeader"
import { Header } from "@/components/layout/Header"
import { MobileNav } from "@/components/layout/MobileNav"
import { OfflineBanner } from "@/components/layout/OfflineBanner"
import { RouteModal } from "@/components/layout/RouteModal"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppRoutes } from "@/routes"

// Halaman dengan kolom lebar dicetak landscape (kop ikut di halaman yang sama).
const LANDSCAPE_PATHS = ["/reports/worksheet", "/reports/managed-assets"]

/** Rute yang tampil sebagai modal di atas halaman daftar; `parent` dipakai bila dibuka langsung lewat URL. */
const MODAL_ROUTES: { path: string; parent: string; form?: boolean }[] = [
  { path: "/transactions/:id", parent: "/penerimaan" },
  { path: "/penerimaan/new", parent: "/penerimaan", form: true },
  { path: "/penerimaan/:id/edit", parent: "/penerimaan", form: true },
  { path: "/pengeluaran/new", parent: "/pengeluaran", form: true },
  { path: "/pengeluaran/:id/edit", parent: "/pengeluaran", form: true },
  { path: "/wakif/:id", parent: "/wakif" },
  { path: "/assets/new", parent: "/assets", form: true },
  { path: "/assets/:id/edit", parent: "/assets", form: true },
  { path: "/assets/:id", parent: "/assets" },
  { path: "/journals/:id", parent: "/journals" },
]

const matchModal = (pathname: string) => MODAL_ROUTES.find((m) => matchPath({ path: m.path, end: true }, pathname))

export function AppLayout() {
  const location = useLocation()
  const modal = matchModal(location.pathname)

  // Ingat halaman non-modal terakhir sebagai latar modal.
  const [base, setBase] = useState<Location | null>(null)
  if (!modal && base !== location) setBase(location)

  const background: Location | null = modal
    ? (base ?? { ...location, pathname: modal.parent, search: "", hash: "", key: "bg", state: null })
    : null

  const landscape = LANDSCAPE_PATHS.includes((background ?? location).pathname)
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <OfflineBanner />
        <div className="contents print:hidden"><Header /></div>
        <div className="min-w-0 flex-1 overflow-x-clip p-4 pt-3 pb-24 md:p-8 md:pt-4 md:pb-8">
          <div className={`mx-auto flex max-w-7xl flex-col gap-6${landscape ? " print-landscape" : ""}`}>
            <PrintHeader />
            <div data-print-root className={background ? "print:hidden" : undefined}>
              <AppRoutes location={background ?? location} />
            </div>
          </div>
        </div>
      </SidebarInset>
      <MobileNav />
      {background && modal ? (
        <RouteModal key={modal.parent} backTo={background} guard={!!modal.form}>
          <AppRoutes location={location} />
        </RouteModal>
      ) : null}
    </SidebarProvider>
  )
}
