import { useQuery } from "@tanstack/react-query"
import { settingsApi } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import { formatDate, todayISO } from "@/lib/format"

/** Kop surat resmi (logo + identitas lembaga, garis ganda) yang hanya tampil saat dicetak / disimpan sebagai PDF. */
export function PrintHeader() {
  const org = useQuery({ queryKey: queryKeys.orgName, queryFn: () => settingsApi.org(), staleTime: Infinity })
  return (
    <div className="print-kop hidden print:block">
      <div className="flex items-center gap-4">
        <img src="/logo-waksya.png" alt="Logo WAKSYA.ID" className="size-[22mm] shrink-0 object-contain" />
        <div className="flex flex-1 flex-col items-center gap-0.5 text-center leading-tight">
          <p className="kop-instansi">{org.data?.name ?? "WAKSYA.ID"}</p>
          <p className="kop-sistem">WAKSYA.ID — Wakaf Syariah Terintegrasi</p>
        </div>
        <span className="size-[22mm] shrink-0" aria-hidden />
      </div>
      <div className="kop-rule" />
      <p className="kop-meta">Dicetak pada {formatDate(todayISO())}</p>
    </div>
  )
}
