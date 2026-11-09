import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { FolderOpenIcon, PlusIcon } from "lucide-react"
import { useAuth } from "@/auth/auth-context"
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable"
import { canManageDocuments, DocumentDetailDialog, DocumentFormDialog } from "@/components/shared/DocumentDialogs"
import { PageHeader } from "@/components/shared/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { CATEGORY_KEYS, categoryMeta, DOC_CATEGORIES } from "@/lib/archive"
import { formatBytes } from "@/lib/audit"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { documentsApi, normalizePaginated } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import type { ArchiveDocument, DocumentCategory } from "@/types"

const PAGE_SIZE = 10

function useDebounced<T>(value: T, ms = 350): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

export default function ArchivePage() {
  const { hasRole } = useAuth()
  const canManage = canManageDocuments(hasRole as never)
  const [category, setCategory] = useState<DocumentCategory | "all">("all")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [creating, setCreating] = useState(false)
  const [open, setOpen] = useState<ArchiveDocument | null>(null)
  const q = useDebounced(search.trim())

  const params = { page, limit: PAGE_SIZE, q: q || undefined, category: category === "all" ? undefined : category }
  const list = useQuery({ queryKey: queryKeys.documents(params), queryFn: () => documentsApi.list(params) })
  const summary = useQuery({ queryKey: queryKeys.documentSummary, queryFn: () => documentsApi.summary() })
  const paginated = normalizePaginated(list.data, page, PAGE_SIZE)
  const counts = new Map(summary.data?.by_category.map((c) => [c.category, c.n]))
  const total = summary.data?.total ?? 0

  const columns: DataTableColumn<ArchiveDocument>[] = [
    {
      key: "title",
      header: "Dokumen",
      className: "min-w-64",
      render: (d) => {
        const c = categoryMeta(d.category)
        return (
          <span className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <c.icon className="size-4" />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-medium">{d.title}</span>
              <span className="truncate font-mono text-xs text-muted-foreground">{d.doc_number}</span>
            </span>
          </span>
        )
      },
    },
    { key: "category", header: "Kategori", render: (d) => <Badge variant="secondary">{categoryMeta(d.category).short}</Badge> },
    {
      key: "related",
      header: "Terkait",
      render: (d) => {
        const parts: { to: string; text: string }[] = []
        if (d.asset_id) parts.push({ to: `/assets/${d.asset_id}`, text: d.asset_name ?? d.asset_code ?? "Aset" })
        if (d.wakif_id) parts.push({ to: `/wakif/${d.wakif_id}`, text: d.wakif_name ?? "Wakif" })
        if (d.transaction_id) parts.push({ to: `/transactions/${d.transaction_id}`, text: d.transaction_number ?? "Transaksi" })
        if (parts.length === 0) return <span className="text-muted-foreground">—</span>
        return (
          <span className="flex max-w-56 flex-col leading-tight">
            {parts.map((p) => (
              <Link
                key={p.to}
                to={p.to}
                onClick={(e) => e.stopPropagation()}
                className="truncate text-primary underline-offset-4 hover:underline"
              >
                {p.text}
              </Link>
            ))}
          </span>
        )
      },
    },
    { key: "date", header: "Tanggal", render: (d) => formatDate(d.doc_date ?? d.created_at) },
    { key: "size", header: "Ukuran", className: "text-right", render: (d) => <span className="tabular-nums">{formatBytes(d.file_size)}</span> },
    { key: "by", header: "Diunggah oleh", render: (d) => d.uploaded_by_name ?? "-" },
  ]

  const err = list.error instanceof Error ? list.error.message : null
  const tile = "flex min-w-0 items-center gap-3 rounded-xl border bg-card px-3.5 py-3 text-left outline-none transition-colors hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50"

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Arsip Dokumen"
        description="Pusat penyimpanan dokumen wakaf: sertifikat, akta ikrar, bukti transaksi, laporan, dan legalitas nazhir."
        printable={false}
        actions={
          canManage ? (
            <Button onClick={() => setCreating(true)}>
              <PlusIcon data-icon="inline-start" />
              Unggah Dokumen
            </Button>
          ) : null
        }
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
        <button
          type="button"
          onClick={() => { setCategory("all"); setPage(1) }}
          className={cn(tile, category === "all" && "border-primary bg-accent/60")}
          aria-pressed={category === "all"}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FolderOpenIcon className="size-4" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-medium">Semua</span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {total.toLocaleString("id-ID")} · {formatBytes(summary.data?.total_size ?? 0)}
            </span>
          </span>
        </button>
        {CATEGORY_KEYS.map((k) => {
          const c = DOC_CATEGORIES[k]
          const active = category === k
          return (
            <button
              key={k}
              type="button"
              onClick={() => { setCategory(k); setPage(1) }}
              className={cn(tile, active && "border-primary bg-accent/60")}
              aria-pressed={active}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <c.icon className="size-4" />
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-sm font-medium">{c.short}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{(counts.get(k) ?? 0).toLocaleString("id-ID")} dokumen</span>
              </span>
            </button>
          )
        })}
      </div>

      <DataTable<ArchiveDocument>
        title={category === "all" ? "Semua Dokumen" : DOC_CATEGORIES[category].label}
        description={`${paginated.total.toLocaleString("id-ID")} dokumen`}
        columns={columns}
        rows={paginated.items}
        rowKey={(d) => String(d.id)}
        isLoading={list.isLoading}
        error={err}
        onRetry={() => list.refetch()}
        emptyTitle={q || category !== "all" ? "Dokumen tidak ditemukan" : "Arsip masih kosong"}
        emptyDescription={
          q || category !== "all"
            ? "Coba kata kunci atau kategori lain."
            : canManage
              ? "Unggah dokumen pertama: sertifikat tanah, akta ikrar wakaf, atau bukti transaksi."
              : "Dokumen akan tampil di sini setelah diunggah."
        }
        onRowClick={setOpen}
        serverSearch={{ value: search, onChange: (v) => { setSearch(v); setPage(1) } }}
        searchPlaceholder="Cari judul, nomor dokumen, nama file, atau aset..."
        page={paginated.page}
        totalPages={paginated.total_pages}
        total={paginated.total}
        onPageChange={setPage}
        pageSize={PAGE_SIZE}
      />

      <Dialog open={creating} onOpenChange={setCreating}>
        {creating ? <DocumentFormDialog onDone={() => setCreating(false)} /> : null}
      </Dialog>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        {open ? <DocumentDetailDialog doc={open} onClose={() => setOpen(null)} /> : null}
      </Dialog>
    </div>
  )
}
