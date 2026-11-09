import { useQuery } from "@tanstack/react-query"
import { ArrowRightIcon } from "lucide-react"
import { DetailCard } from "@/components/shared/DetailLayout"
import { Skeleton } from "@/components/ui/skeleton"
import { auditApi, normalizeList } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import { actionMeta, fieldLabel, formatValue, initials, parseDetails, TONE_CLASS, TONE_DOT } from "@/lib/audit"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AuditLog } from "@/types"

/** Tabel Field | Sebelum | Sesudah untuk perubahan data. */
export function ChangesTable({ changes }: { changes: { field: string; from: unknown; to: unknown }[] }) {
  return (
    <DetailCard>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/60 text-left text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
            <th className="px-5 py-2.5 font-semibold">Data</th>
            <th className="px-3 py-2.5 font-semibold">Sebelum</th>
            <th className="px-5 py-2.5 font-semibold">Sesudah</th>
          </tr>
        </thead>
        <tbody>
          {changes.map((c) => (
            <tr key={c.field} className="border-b last:border-0 align-top">
              <td className="px-5 py-3 font-medium">{fieldLabel(c.field)}</td>
              <td className="px-3 py-3 text-red-700 line-through decoration-red-400/60 [overflow-wrap:anywhere] dark:text-red-300">
                {formatValue(c.field, c.from)}
              </td>
              <td className="px-5 py-3 font-medium text-emerald-700 [overflow-wrap:anywhere] dark:text-emerald-300">
                {formatValue(c.field, c.to)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </DetailCard>
  )
}

/** Riwayat perubahan satu objek (transaksi, wakif, dokumen, ...) dari audit trail, terbaru di atas. */
export function EntityHistory({ entityType, entityId }: { entityType: string; entityId: string }) {
  const q = useQuery({
    queryKey: queryKeys.entityAudit(entityType, entityId),
    queryFn: () => auditApi.list({ entity_type: entityType, entity_id: entityId, limit: 50 }),
  })
  const items: AuditLog[] = normalizeList(q.data)

  if (q.isLoading) return <Skeleton className="h-24 w-full rounded-2xl" />
  if (q.isError || items.length === 0) {
    return (
      <p className="rounded-2xl border bg-card px-5 py-4 text-sm text-muted-foreground">
        {q.isError ? "Riwayat perubahan tidak dapat dimuat." : "Belum ada riwayat perubahan."}
      </p>
    )
  }

  return (
    <ol className="flex flex-col rounded-2xl border bg-card px-5 py-1">
      {items.map((log) => {
        const meta = actionMeta(log.action)
        const d = parseDetails(log)
        return (
          <li key={log.id} className="relative flex gap-3 border-b py-3.5 last:border-0">
            <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", TONE_DOT[meta.tone])} aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                <span className="font-medium">{meta.label}</span>
                <span className="text-muted-foreground">oleh {log.user_name ?? "sistem"}</span>
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">{formatDateTime(log.created_at)}</span>
              </div>
              {d.changes.map((c) => (
                <p key={c.field} className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/80">{fieldLabel(c.field)}:</span>
                  <span className="line-through">{formatValue(c.field, c.from)}</span>
                  <ArrowRightIcon className="size-3" />
                  <span className="font-medium text-foreground">{formatValue(c.field, c.to)}</span>
                </p>
              ))}
              {(log.action === "transaction_reject" || log.action === "transaction_reverse") && d.facts.length > 0 ? (
                <p className="text-xs text-muted-foreground">
                  {d.facts.map(([k, v]) => `${k}: ${v}`).join(" · ")}
                </p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function ActionBadge({ action }: { action: string }) {
  const meta = actionMeta(action)
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap", TONE_CLASS[meta.tone])}>
      <span className={cn("size-1.5 rounded-full", TONE_DOT[meta.tone])} />
      {meta.label}
    </span>
  )
}

export function UserChip({ name }: { name: string | null }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
        {initials(name)}
      </span>
      <span className="truncate">{name ?? "Sistem"}</span>
    </span>
  )
}
