import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { SearchIcon } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"
import { DataState } from "@/components/shared/DataState"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export interface DataTableColumn<T> {
  key: string
  header: string
  className?: string
  /** Mobile card view: render this field across the full card width (auto for long-text headers). */
  mobileFull?: boolean
  render: (row: T) => ReactNode
}

const FULL_WIDTH_HEADER = /deskripsi|keterangan|alamat|catatan|lokasi|uraian|nama aset|aksi/i

interface DataTableProps<T> {
  title?: string
  description?: string
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  isLoading?: boolean
  error?: string | null
  emptyTitle?: string
  emptyDescription?: string
  /** Shows a retry button in the error state. */
  onRetry?: () => void
  onRowClick?: (row: T) => void
  toolbar?: ReactNode
  searchPlaceholder?: string
  /** Client-side search predicate; omit to disable the search box. */
  searchPredicate?: (row: T, query: string) => boolean
  /** Pencarian di server: nilai dikendalikan pemanggil, baris tidak difilter lagi di klien. */
  serverSearch?: { value: string; onChange: (v: string) => void }
  actions?: ReactNode
  /** Server-side pagination info. Omit for client-side pagination. */
  page?: number
  totalPages?: number
  total?: number
  onPageChange?: (page: number) => void
  /** Fallback client-side page size when server info is absent. */
  pageSize?: number
  skeletonRows?: number
  className?: string
}

function windowedPages(current: number, total: number): (number | "ellipsis")[] {
  const pages: (number | "ellipsis")[] = []
  const show = 5
  const start = Math.max(1, Math.min(current - 2, total - show + 1))
  const end = Math.min(total, start + show - 1)
  for (let p = 1; p <= total; p += 1) {
    if (p === 1 || p === total || (p >= start && p <= end)) {
      pages.push(p)
    } else if (pages[pages.length - 1] !== "ellipsis") {
      pages.push("ellipsis")
    }
  }
  return pages
}

export function DataTable<T>({
  title,
  description,
  columns,
  rows,
  rowKey,
  isLoading = false,
  error = null,
  emptyTitle = "Belum ada data",
  emptyDescription = "Data akan tampil di sini setelah tersedia.",
  onRetry,
  onRowClick,
  toolbar,
  searchPlaceholder,
  searchPredicate,
  serverSearch,
  actions,
  page,
  totalPages,
  total,
  onPageChange,
  pageSize = 10,
  skeletonRows = 6,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState("")
  const [localPage, setLocalPage] = useState(1)

  const filtered = useMemo(() => {
    if (serverSearch || !searchPredicate || query.trim() === "") return rows
    const q = query.trim().toLowerCase()
    return rows.filter((row) => searchPredicate(row, q))
  }, [rows, query, searchPredicate, serverSearch])

  const isServerPaginated = totalPages != null && onPageChange != null
  const effectivePage = isServerPaginated ? (page ?? 1) : localPage
  const effectiveTotalPages = isServerPaginated
    ? Math.max(1, totalPages ?? 1)
    : Math.max(1, Math.ceil(filtered.length / pageSize))
  const visibleRows = isServerPaginated ? filtered : filtered.slice((effectivePage - 1) * pageSize, effectivePage * pageSize)

  useEffect(() => {
    if (!isServerPaginated && localPage > effectiveTotalPages) {
      setLocalPage(1)
    }
  }, [isServerPaginated, localPage, effectiveTotalPages])

  const goToPage = (p: number) => {
    if (isServerPaginated) onPageChange?.(p)
    else setLocalPage(p)
  }

  const controls =
    searchPredicate || serverSearch || toolbar || actions ? (
      <div className="flex flex-col gap-1.5 rounded-xl border bg-muted/40 p-1.5 sm:flex-row sm:items-center">
        {searchPredicate || serverSearch ? (
          <div className="relative min-w-0 flex-1 sm:min-w-56">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={serverSearch ? serverSearch.value : query}
              onChange={(e) => {
                if (serverSearch) serverSearch.onChange(e.target.value)
                else setQuery(e.target.value)
                if (!isServerPaginated) setLocalPage(1)
              }}
              placeholder={searchPlaceholder ?? "Cari..."}
              aria-label={searchPlaceholder ?? "Cari"}
              className="h-9 rounded-lg border-transparent bg-transparent pl-9 shadow-none focus-visible:bg-card dark:bg-transparent"
            />
          </div>
        ) : null}
        {(searchPredicate || serverSearch) && (toolbar || actions) ? (
          <span aria-hidden className="hidden h-5 w-px bg-border sm:block" />
        ) : null}
        {toolbar ? (
          <div className="grid min-w-0 grid-cols-2 gap-1.5 sm:flex sm:flex-wrap max-sm:[&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:!h-9 max-sm:[&_[data-slot=select-trigger]]:min-w-0 sm:[&_[data-slot=select-trigger]]:min-w-52 [&_[data-slot=select-trigger]]:rounded-lg [&_[data-slot=select-trigger]]:border-border [&_[data-slot=select-trigger]]:bg-card [&_[data-slot=select-trigger]]:shadow-xs">
            {toolbar}
          </div>
        ) : null}
        {actions}
      </div>
    ) : null

  return (
    <Card className={cn("@container/card gap-0 py-0", className)}>
      {title || controls ? (
        <div className="flex flex-col gap-4 border-b px-5 py-4">
          {title ? (
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-base font-semibold">{title}</CardTitle>
              {description ? <CardDescription>{description}</CardDescription> : null}
            </div>
          ) : null}
          {controls}
        </div>
      ) : null}
      <CardContent className="px-0">
        <div className="[&>[role=status]]:p-5 [&>[role=alert]]:m-5 [&>[data-slot=empty]]:py-12">
        <DataState
          isLoading={isLoading && !error}
          isError={!!error}
          error={error ? new Error(error) : null}
          onRetry={onRetry}
          isEmpty={visibleRows.length === 0}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          rows={skeletonRows}
        >
          <>
            {/* Mobile: one card per row. Desktop (and print): regular table. */}
            <ul data-print-skip className="flex flex-col gap-3 p-4 md:hidden print:hidden">
              {visibleRows.map((row) => {
                const [primary, ...rest] = columns
                const fields = rest.filter((c) => c.header)
                const extras = rest.filter((c) => !c.header)
                return (
                  <li
                    key={rowKey(row)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      "rounded-2xl border bg-muted/30 p-4 transition-colors",
                      onRowClick && "cursor-pointer active:bg-accent/60",
                    )}
                  >
                    <div className="min-w-0 text-[0.95rem] font-medium">{primary.render(row)}</div>
                    {fields.length > 0 ? (
                      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                        {fields.map((col) => (
                          <div
                            key={col.key}
                            className={cn(
                              "min-w-0",
                              (col.mobileFull ?? FULL_WIDTH_HEADER.test(col.header)) && "col-span-2",
                            )}
                          >
                            <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">{col.header}</dt>
                            <dd className="mt-0.5 break-words">{col.render(row)}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                    {extras.length > 0 ? (
                      <div className="mt-3 flex justify-end gap-2 border-t pt-3">
                        {extras.map((col) => (
                          <span key={col.key}>{col.render(row)}</span>
                        ))}
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
            <div data-print-skip className="hidden md:block print:block [&_td:first-child]:pl-5 [&_td:last-child]:pr-5 [&_th:first-child]:pl-5 [&_th:last-child]:pr-5">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((col) => (
                    <TableHead key={col.key} className={col.className}>
                      {col.header}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRows.map((row) => (
                  <TableRow
                    key={rowKey(row)}
                    className={onRowClick ? "cursor-pointer hover:bg-accent/60" : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {columns.map((col) => (
                      <TableCell key={col.key} className={col.className}>
                        {col.render(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
            {/* Tabel penuh (semua baris hasil filter) khusus untuk dokumen cetak */}
            <table hidden data-print-table>
              <thead>
                <tr>
                  {columns.filter((c) => c.header).map((c) => (
                    <th key={c.key} className={c.className}>{c.header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(isServerPaginated ? filtered : filtered).map((row) => (
                  <tr key={rowKey(row)}>
                    {columns.filter((c) => c.header).map((c) => (
                      <td key={c.key} className={c.className}>{c.render(row)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div data-print-skip className="flex flex-col items-center gap-3 border-t bg-muted/30 px-5 py-3 sm:flex-row sm:justify-between print:hidden">
              <p className="text-xs text-muted-foreground tabular-nums">
                {total != null
                  ? `Total ${total.toLocaleString("id-ID")} data`
                  : filtered.length === 0
                    ? "0 data"
                    : `Menampilkan ${(effectivePage - 1) * pageSize + 1}–${Math.min(effectivePage * pageSize, filtered.length)} dari ${filtered.length} data`}
              </p>
              {effectiveTotalPages > 1 ? (
                <Pagination className="mx-0 w-auto">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        text="Sebelumnya"
                        onClick={() => goToPage(Math.max(1, effectivePage - 1))}
                        aria-disabled={effectivePage <= 1}
                        className={effectivePage <= 1 ? "pointer-events-none opacity-50" : undefined}
                      />
                    </PaginationItem>
                    {windowedPages(effectivePage, effectiveTotalPages).map((p, idx) =>
                      p === "ellipsis" ? (
                        <PaginationItem key={`ellipsis-${idx}`} className="max-sm:hidden">
                          <span className="px-2 text-muted-foreground">…</span>
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={p} className={p === effectivePage ? undefined : "max-sm:hidden"}>
                          <PaginationLink isActive={p === effectivePage} onClick={() => goToPage(p)}>
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}
                    <PaginationItem>
                      <PaginationNext
                        text="Selanjutnya"
                        onClick={() => goToPage(Math.min(effectiveTotalPages, effectivePage + 1))}
                        aria-disabled={effectivePage >= effectiveTotalPages}
                        className={effectivePage >= effectiveTotalPages ? "pointer-events-none opacity-50" : undefined}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              ) : null}
            </div>
          </>
        </DataState>
        </div>
      </CardContent>
    </Card>
  )
}

