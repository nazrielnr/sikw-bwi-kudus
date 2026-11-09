import { useQuery } from "@tanstack/react-query"
import { PrinterIcon } from "lucide-react"
import { useLocation } from "react-router-dom"
import { useAuth } from "@/auth/auth-context"
import { roleLabel } from "@/components/layout/Header"
import { Button } from "@/components/ui/button"
import { printDocument } from "@/lib/print-document"
import { settingsApi } from "@/services/api"
import { queryKeys } from "@/services/query-keys"

const SIGNED = ["/reports", "/trial-balance", "/ledger"]

/** Mencetak halaman sebagai dokumen kustom (kop, tabel bersih, nomor halaman); pilih "Simpan sebagai PDF" di dialog. */
export function PrintButton({ label = "Cetak / PDF", full = false }: { label?: string; full?: boolean }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const org = useQuery({ queryKey: queryKeys.orgName, queryFn: () => settingsApi.org(), staleTime: Infinity })

  const print = () => {
    const root = document.querySelector("[data-route-modal]") ?? document.querySelector("[data-print-root]")
    if (!root) return window.print()
    const isReport = pathname.startsWith("/reports") || pathname.startsWith("/trial-balance")
    printDocument(root, {
      org: org.data?.name ?? "Badan Wakaf Indonesia Kabupaten Kudus",
      user: user?.name ?? "-",
      role: user ? roleLabel(user.role) : "",
      signature: SIGNED.some((p) => pathname.startsWith(p)),
      docType: isReport ? "Laporan" : pathname.startsWith("/transactions") ? "Bukti Transaksi" : "Dokumen",
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={full ? "lg" : "icon-lg"}
      className="print:hidden"
      title="Cetak halaman ini atau simpan sebagai PDF"
      aria-label={label}
      onClick={print}
    >
      <PrinterIcon data-icon={full ? "inline-start" : undefined} />
      {full ? label : null}
    </Button>
  )
}
