import type { ReactNode } from "react"
import { useNavigate, type Location } from "react-router-dom"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { RouteModalContext } from "@/components/layout/modal-context"

/** Modal berbasis rute: tutup = kembali ke halaman latar. Form tidak tertutup oleh klik di luar. */
export function RouteModal({
  children,
  backTo,
  guard,
}: {
  children: ReactNode
  backTo: Location
  /** Cegah penutupan tidak sengaja (klik di luar) untuk form. */
  guard: boolean
}) {
  const navigate = useNavigate()
  return (
    <Dialog
      open
      disablePointerDismissal={guard}
      onOpenChange={(open) => {
        if (!open) navigate(backTo.pathname + backTo.search, { replace: false })
      }}
    >
      <DialogContent
        data-route-modal
        className="top-4 max-h-[calc(100svh-2rem)] translate-y-0 gap-0 overflow-y-auto bg-background p-5 sm:max-w-5xl sm:p-7 md:top-1/2 md:-translate-y-1/2 print:static print:max-h-none print:max-w-none print:translate-x-0 print:translate-y-0 print:overflow-visible print:p-0 print:shadow-none print:ring-0"
      >
        <DialogTitle className="sr-only">Detail</DialogTitle>
        <DialogDescription className="sr-only">Jendela rincian data</DialogDescription>
        <RouteModalContext.Provider value>{children}</RouteModalContext.Provider>
      </DialogContent>
    </Dialog>
  )
}
