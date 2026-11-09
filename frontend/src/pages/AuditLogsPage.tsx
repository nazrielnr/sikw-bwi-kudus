import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ActivityIcon, CalendarDaysIcon, ClockIcon, UsersIcon } from "lucide-react"
import { ActionBadge, ChangesTable, UserChip } from "@/components/shared/AuditViews"
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable"
import { DateRangeFilter } from "@/components/shared/DateRangeFilter"
import { DetailLayout, DetailRow, DetailRows, DetailSection } from "@/components/shared/DetailLayout"
import { FormDialogContent } from "@/components/shared/FormDialog"
import { PageHeader } from "@/components/shared/PageHeader"
import { SummaryCard } from "@/components/shared/SummaryCard"
import { Dialog } from "@/components/ui/dialog"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ACTION_GROUPS, ACTIONS, actionMeta, changeSummary, ENTITY_LABELS, parseDetails } from "@/lib/audit"
import { formatDateTime } from "@/lib/format"
import { auditApi, normalizePaginated } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import type { AuditLog } from "@/types"

const PAGE_SIZE = 15

function useDebounced<T>(value: T, ms = 350): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

const SESSION_ACTIONS = new Set(["login", "logout", "change_password"])

function entityText(l: AuditLog): { type: string; label: string } {
  const d = parseDetails(l)
  if (SESSION_ACTIONS.has(l.action)) return { type: "Akun", label: "" }
  return { type: ENTITY_LABELS[l.entity_type ?? ""] ?? l.entity_type ?? "-", label: d.label ?? (l.entity_id ? `#${l.entity_id}` : "") }
}

export default function AuditLogsPage() {
  const [page, setPage] = useState(1)
  const [action, setAction] = useState("all")
  const [search, setSearch] = useState("")
  const [from, setFrom] = useState<string | undefined>()
  const [to, setTo] = useState<string | undefined>()
  const [selected, setSelected] = useState<AuditLog | null>(null)
  const q = useDebounced(search.trim())

  const params = {
    page,
    limit: PAGE_SIZE,
    q: q || undefined,
    action: action === "all" ? undefined : action,
    date_from: from,
    date_to: to,
  }
  const list = useQuery({ queryKey: queryKeys.auditLogs(params), queryFn: () => auditApi.list(params) })
  const summary = useQuery({ queryKey: queryKeys.auditSummary, queryFn: () => auditApi.summary() })
  const paginated = normalizePaginated(list.data, page, PAGE_SIZE)
  const s = summary.data

  const columns: DataTableColumn<AuditLog>[] = [
    {
      key: "time",
      header: "Waktu",
      render: (l) => <span className="tabular-nums">{formatDateTime(l.created_at)}</span>,
    },
    { key: "user", header: "Pengguna", render: (l) => <UserChip name={l.user_name} /> },
    { key: "action", header: "Aktivitas", render: (l) => <ActionBadge action={l.action} /> },
    {
      key: "entity",
      header: "Objek",
      render: (l) => {
        const e = entityText(l)
        return (
          <span className="flex flex-col leading-tight">
            <span className="font-medium">{e.label || e.type}</span>
            {e.label ? <span className="text-xs text-muted-foreground">{e.type}</span> : null}
          </span>
        )
      },
    },
    {
      key: "changes",
      header: "Perubahan",
      className: "min-w-56",
      render: (l) => {
        const text = changeSummary(parseDetails(l))
        return text ? <span className="line-clamp-2 text-sm whitespace-normal">{text}</span> : <span className="text-muted-foreground">—</span>
      },
    },
  ]

  const err = list.error instanceof Error ? list.error.message : null
  const reset = () => setPage(1)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Audit Trail"
        description="Rekam jejak setiap aktivitas pengguna: siapa, kapan, dan data apa yang berubah. Tidak dapat diubah maupun dihapus."
        actions={
          <DateRangeFilter
            from={from}
            to={to}
            onFromChange={(v) => { setFrom(v); reset() }}
            onToChange={(v) => { setTo(v); reset() }}
          />
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard title="Total aktivitas" value={(s?.total ?? 0).toLocaleString("id-ID")} icon={<ActivityIcon className="size-4" />} loading={summary.isLoading} />
        <SummaryCard title="Hari ini" value={(s?.today ?? 0).toLocaleString("id-ID")} icon={<ClockIcon className="size-4" />} tone="gold" loading={summary.isLoading} />
        <SummaryCard title="7 hari terakhir" value={(s?.last7days ?? 0).toLocaleString("id-ID")} icon={<CalendarDaysIcon className="size-4" />} tone="sky" loading={summary.isLoading} />
        <SummaryCard
          title="Pengguna aktif (7 hari)"
          value={(s?.active_users_7days ?? 0).toLocaleString("id-ID")}
          description={s?.top_users[0] ? `Teraktif: ${s.top_users[0].user_name}` : undefined}
          icon={<UsersIcon className="size-4" />}
          tone="violet"
          loading={summary.isLoading}
        />
      </div>

      <DataTable<AuditLog>
        title="Log Aktivitas"
        description={`${paginated.total.toLocaleString("id-ID")} entri tercatat`}
        columns={columns}
        rows={paginated.items}
        rowKey={(l) => String(l.id)}
        isLoading={list.isLoading}
        error={err}
        onRetry={() => list.refetch()}
        emptyTitle="Belum ada log aktivitas"
        emptyDescription="Aktivitas pengguna akan tercatat di sini."
        onRowClick={setSelected}
        serverSearch={{ value: search, onChange: (v) => { setSearch(v); reset() } }}
        searchPlaceholder="Cari pengguna, aktivitas, atau nomor dokumen..."
        page={paginated.page}
        totalPages={paginated.total_pages}
        total={paginated.total}
        onPageChange={setPage}
        pageSize={PAGE_SIZE}
        toolbar={
          <Select value={action} onValueChange={(v) => { setAction(v ?? "all"); reset() }}>
            <SelectTrigger size="sm" className="w-52">
              <SelectValue placeholder="Semua Aktivitas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Aktivitas</SelectItem>
              {ACTION_GROUPS.map((g) => (
                <SelectGroup key={g}>
                  <SelectLabel>{g}</SelectLabel>
                  {Object.entries(ACTIONS)
                    .filter(([, m]) => m.group === g)
                    .map(([value, m]) => (
                      <SelectItem key={value} value={value}>
                        {m.label}
                      </SelectItem>
                    ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        {selected ? <AuditDetail log={selected} /> : null}
      </Dialog>
    </div>
  )
}

function AuditDetail({ log }: { log: AuditLog }) {
  const meta = actionMeta(log.action)
  const d = parseDetails(log)
  const e = entityText(log)
  return (
    <FormDialogContent title={meta.label}>
      <DetailLayout
        noPrint
        eyebrow={`Audit · ${meta.group}`}
        title={meta.label}
        badge={<ActionBadge action={log.action} />}
        description={d.label ? `${e.type}: ${d.label}` : e.type}
        meta={[
          ["Pengguna", log.user_name ?? "Sistem"],
          ["Waktu", formatDateTime(log.created_at)],
          ["Alamat IP", log.ip_address ?? "-"],
          ["ID Entri", `#${log.id}`],
        ]}
      >
        <DetailSection
          title="Perubahan Data"
          description={d.changes.length ? "Nilai sebelum dan sesudah perubahan" : undefined}
          first
        >
          {d.changes.length > 0 ? (
            <ChangesTable changes={d.changes} />
          ) : (
            <p className="rounded-2xl border bg-card px-5 py-4 text-sm text-muted-foreground">
              Aktivitas ini tidak mengubah data yang dapat dibandingkan.
            </p>
          )}
        </DetailSection>
        {d.facts.length > 0 ? (
          <DetailSection title="Rincian">
            <DetailRows>
              {d.facts.map(([k, v]) => (
                <DetailRow key={k} label={k} value={v} />
              ))}
            </DetailRows>
          </DetailSection>
        ) : null}
      </DetailLayout>
    </FormDialogContent>
  )
}
