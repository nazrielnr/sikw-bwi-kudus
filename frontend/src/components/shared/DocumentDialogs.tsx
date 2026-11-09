import { useRef, useState, type DragEvent } from "react"
import { Link } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  DownloadIcon,
  ExternalLinkIcon,
  FileIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
  UploadCloudIcon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/auth/auth-context"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { DatePickerField } from "@/components/shared/DatePickerField"
import { EntityHistory } from "@/components/shared/AuditViews"
import { DetailLayout, DetailProse, DetailSection } from "@/components/shared/DetailLayout"
import { FormDialogContent } from "@/components/shared/FormDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { Field, FieldControl, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { ACCEPT, CATEGORY_KEYS, categoryMeta, DOC_CATEGORIES, MAX_FILE_BYTES, previewKind } from "@/lib/archive"
import { formatBytes } from "@/lib/audit"
import { formatDate, formatDateTime } from "@/lib/format"
import { ApiClientError, assetsApi, documentsApi, normalizeList, wakifApi } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import { cn } from "@/lib/utils"
import type { ArchiveDocument, DocumentCategory } from "@/types"

export const canManageDocuments = (hasRole: (...r: never[]) => boolean) =>
  (hasRole as (...r: string[]) => boolean)("admin", "bendahara", "pengelola_aset")

const NONE = "none"
const idOrNull = (v: string) => (v === NONE || v === "" ? null : Number(v))

export interface DocLinks {
  asset_id?: number | null
  wakif_id?: number | null
  transaction_id?: number | null
}

/** Dialog unggah (file baru) atau ubah metadata dokumen. `lockLinks` mengunci keterkaitan (mis. dari halaman aset). */
export function DocumentFormDialog({
  doc,
  defaults,
  lockLinks = false,
  onDone,
}: {
  doc?: ArchiveDocument
  defaults?: DocLinks
  lockLinks?: boolean
  onDone: (saved?: ArchiveDocument) => void
}) {
  const queryClient = useQueryClient()
  const editing = !!doc
  const fileInput = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [title, setTitle] = useState(doc?.title ?? "")
  const [category, setCategory] = useState<DocumentCategory>(doc?.category ?? "lainnya")
  const [docDate, setDocDate] = useState<string | undefined>(doc?.doc_date ?? undefined)
  const [assetId, setAssetId] = useState(String(doc?.asset_id ?? defaults?.asset_id ?? NONE))
  const [wakifId, setWakifId] = useState(String(doc?.wakif_id ?? defaults?.wakif_id ?? NONE))
  const transactionId = doc?.transaction_id ?? defaults?.transaction_id ?? null
  const [description, setDescription] = useState(doc?.description ?? "")
  const [error, setError] = useState<string | null>(null)

  const assets = useQuery({ queryKey: queryKeys.assets({ pick: true }), queryFn: () => assetsApi.list({ limit: 100 }) })
  const wakif = useQuery({ queryKey: queryKeys.wakif({ pick: true }), queryFn: () => wakifApi.list({ limit: 100 }) })

  const pick = (f: File | undefined | null) => {
    if (!f) return
    if (f.size > MAX_FILE_BYTES) return setError("Ukuran file maksimal 10 MB")
    setError(null)
    setFile(f)
    if (title.trim() === "") setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "))
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    pick(e.dataTransfer.files?.[0])
  }

  const save = useMutation({
    mutationFn: async () => {
      const data = {
        title: title.trim(),
        category,
        description: description.trim() || undefined,
        doc_date: docDate,
        asset_id: idOrNull(assetId),
        wakif_id: idOrNull(wakifId),
        transaction_id: transactionId,
      }
      return editing ? documentsApi.update(doc.id, data) : documentsApi.upload(file!, data)
    },
    onSuccess: (saved) => {
      toast.success(editing ? "Dokumen diperbarui" : "Dokumen diunggah ke arsip")
      queryClient.invalidateQueries({ queryKey: ["documents"] })
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] })
      onDone(saved)
    },
    onError: (e) => setError(e instanceof ApiClientError ? e.message : "Gagal menyimpan dokumen"),
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing && !file) return setError("Pilih file yang akan diunggah")
    if (title.trim() === "") return setError("Judul dokumen wajib diisi")
    setError(null)
    save.mutate()
  }

  return (
    <FormDialogContent title={editing ? "Ubah Dokumen" : "Unggah Dokumen"}>
      <form onSubmit={submit} noValidate>
        <DetailLayout
          noPrint
          eyebrow="Arsip Dokumen"
          title={editing ? "Ubah Dokumen" : "Unggah Dokumen"}
          description={
            editing
              ? `Perbarui data ${doc.doc_number}. File asli tidak berubah.`
              : "File disimpan terpusat di arsip, diberi nomor dokumen otomatis, dan dapat dicari berdasarkan kategori, nomor, atau aset."
          }
          meta={editing ? [["No. Dokumen", doc.doc_number]] : undefined}
          actions={
            <>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? <Loader2Icon className="animate-spin" data-icon="inline-start" /> : editing ? <SaveIcon data-icon="inline-start" /> : <UploadCloudIcon data-icon="inline-start" />}
                {editing ? "Simpan Perubahan" : "Unggah ke Arsip"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => onDone()} disabled={save.isPending}>
                Batal
              </Button>
            </>
          }
        >
          {!editing ? (
            <DetailSection title="File" first>
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInput.current?.click()}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileInput.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed bg-card px-6 py-8 text-center outline-none transition-colors hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50",
                  dragging && "border-primary bg-accent/60",
                )}
              >
                <input ref={fileInput} type="file" hidden accept={ACCEPT} onChange={(e) => pick(e.target.files?.[0])} />
                {file ? (
                  <>
                    <FileIcon className="size-8 text-muted-foreground" />
                    <p className="max-w-full truncate text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                    <Button type="button" variant="ghost" size="xs" onClick={(e) => { e.stopPropagation(); setFile(null) }}>
                      <XIcon data-icon="inline-start" />
                      Ganti file
                    </Button>
                  </>
                ) : (
                  <>
                    <UploadCloudIcon className="size-8 text-muted-foreground" />
                    <p className="text-sm font-medium">Tarik file ke sini, atau klik untuk memilih</p>
                    <p className="text-xs text-muted-foreground">PDF, gambar, Word, Excel, atau PowerPoint. Maksimal 10 MB.</p>
                  </>
                )}
              </div>
            </DetailSection>
          ) : null}

          <DetailSection title="Data Dokumen" first={editing}>
            <FieldGroup>
              <Field data-invalid={error && title.trim() === "" ? true : undefined}>
                <FieldLabel htmlFor="doc-title">Judul</FieldLabel>
                <FieldControl>
                  <Input id="doc-title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="Misal: Sertifikat Tanah Wakaf Desa Sukamaju" />
                </FieldControl>
              </Field>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                <Field>
                  <FieldLabel>Kategori</FieldLabel>
                  <FieldControl>
                    <Select value={category} onValueChange={(v) => setCategory((v ?? "lainnya") as DocumentCategory)}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_KEYS.map((k) => (
                          <SelectItem key={k} value={k}>
                            {DOC_CATEGORIES[k].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FieldControl>
                </Field>
                <DatePickerField label="Tanggal Dokumen" value={docDate} onChange={setDocDate} placeholder="Opsional" />
              </div>
              {!lockLinks ? (
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <Field>
                    <FieldLabel>Terkait Aset</FieldLabel>
                    <FieldControl>
                      <Select value={assetId} onValueChange={(v) => setAssetId(v ?? NONE)}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Tidak terkait" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NONE}>Tidak terkait</SelectItem>
                          {normalizeList(assets.data).map((a) => (
                            <SelectItem key={a.id} value={String(a.id)}>
                              {a.asset_code} — {a.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FieldControl>
                  </Field>
                  <Field>
                    <FieldLabel>Terkait Wakif</FieldLabel>
                    <FieldControl>
                      <Select value={wakifId} onValueChange={(v) => setWakifId(v ?? NONE)}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Tidak terkait" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NONE}>Tidak terkait</SelectItem>
                          {normalizeList(wakif.data).map((w) => (
                            <SelectItem key={w.id} value={String(w.id)}>
                              {w.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FieldControl>
                  </Field>
                </div>
              ) : null}
              <Field>
                <FieldLabel htmlFor="doc-desc">Keterangan</FieldLabel>
                <FieldControl>
                  <Textarea id="doc-desc" rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Catatan singkat tentang dokumen (opsional)" />
                </FieldControl>
              </Field>
              {error ? <FieldError>{error}</FieldError> : null}
            </FieldGroup>
          </DetailSection>
        </DetailLayout>
      </form>
    </FormDialogContent>
  )
}

/** Detail dokumen: pratinjau di kanan, identitas dan aksi di kiri. */
export function DocumentDetailDialog({ doc, onClose }: { doc: ArchiveDocument; onClose: () => void }) {
  const queryClient = useQueryClient()
  const { hasRole, user } = useAuth()
  const canManage = canManageDocuments(hasRole as never)
  const canSeeAudit = user ? ["admin", "pemeriksa", "pimpinan"].includes(user.role) : false
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const cat = categoryMeta(doc.category)
  const kind = previewKind(doc.file_name)
  const src = documentsApi.fileUrl(doc.id)

  const remove = useMutation({
    mutationFn: () => documentsApi.remove(doc.id),
    onSuccess: () => {
      toast.success("Dokumen dihapus dari arsip")
      queryClient.invalidateQueries({ queryKey: ["documents"] })
      queryClient.invalidateQueries({ queryKey: ["audit-logs"] })
      onClose()
    },
    onError: (e) => toast.error(e instanceof ApiClientError ? e.message : "Gagal menghapus dokumen"),
  })

  if (editing) {
    return (
      <DocumentFormDialog
        doc={doc}
        onDone={(saved) => {
          setEditing(false)
          if (saved) onClose()
        }}
      />
    )
  }

  return (
    <FormDialogContent title={doc.title}>
      <DetailLayout
        noPrint
        eyebrow={cat.label}
        title={doc.title}
        badge={<Badge variant="secondary">{doc.doc_number}</Badge>}
        description={doc.description}
        meta={[
          ["Tanggal dokumen", doc.doc_date ? formatDate(doc.doc_date) : "-"],
          ["File", `${doc.file_name} · ${formatBytes(doc.file_size)}`],
          ["Diunggah oleh", doc.uploaded_by_name ?? "-"],
          ["Diunggah pada", formatDateTime(doc.created_at)],
        ]}
        actions={
          <>
            <Button nativeButton={false} render={<a href={documentsApi.fileUrl(doc.id, true)} />}>
              <DownloadIcon data-icon="inline-start" />
              Unduh
            </Button>
            <Button variant="outline" nativeButton={false} render={<a href={src} target="_blank" rel="noreferrer" />}>
              <ExternalLinkIcon data-icon="inline-start" />
              Buka di tab baru
            </Button>
            {canManage ? (
              <>
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <PencilIcon data-icon="inline-start" />
                  Ubah Data
                </Button>
                <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
                  <Trash2Icon data-icon="inline-start" />
                  Hapus
                </Button>
              </>
            ) : null}
          </>
        }
      >
        <DetailSection title="Pratinjau" first>
          {kind === "image" ? (
            <img src={src} alt={doc.title} className="max-h-[60vh] w-full rounded-2xl border bg-card object-contain" />
          ) : kind === "pdf" ? (
            <iframe src={src} title={doc.title} className="h-[60vh] w-full rounded-2xl border bg-card" />
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-2xl border bg-card px-6 py-12 text-center">
              <FileIcon className="size-9 text-muted-foreground" />
              <p className="text-sm font-medium">Pratinjau tidak tersedia untuk jenis file ini</p>
              <p className="text-xs text-muted-foreground">Unduh file untuk membukanya di aplikasi yang sesuai.</p>
            </div>
          )}
        </DetailSection>

        {doc.asset_id || doc.wakif_id || doc.transaction_id ? (
          <DetailSection title="Terkait">
            <div className="flex flex-wrap gap-2">
              {doc.asset_id ? (
                <Button variant="outline" size="sm" nativeButton={false} render={<Link to={`/assets/${doc.asset_id}`} />}>
                  Aset: {doc.asset_code} {doc.asset_name}
                </Button>
              ) : null}
              {doc.wakif_id ? (
                <Button variant="outline" size="sm" nativeButton={false} render={<Link to={`/wakif/${doc.wakif_id}`} />}>
                  Wakif: {doc.wakif_name}
                </Button>
              ) : null}
              {doc.transaction_id ? (
                <Button variant="outline" size="sm" nativeButton={false} render={<Link to={`/transactions/${doc.transaction_id}`} />}>
                  Transaksi: {doc.transaction_number}
                </Button>
              ) : null}
            </div>
          </DetailSection>
        ) : null}

        {doc.description && doc.description.length > 160 ? (
          <DetailSection title="Keterangan">
            <DetailProse>{doc.description}</DetailProse>
          </DetailSection>
        ) : null}

        {canSeeAudit ? (
          <DetailSection title="Riwayat Perubahan">
            <EntityHistory entityType="document" entityId={String(doc.id)} />
          </DetailSection>
        ) : null}
      </DetailLayout>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Hapus dokumen dari arsip?"
        description={`${doc.doc_number} · ${doc.title} akan dihapus beserta filenya. Tindakan ini tercatat di audit trail.`}
        pending={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </FormDialogContent>
  )
}

/** Daftar dokumen untuk satu aset / wakif / transaksi, dengan tombol unggah (dipakai di halaman detail). */
export function EntityDocuments({ links }: { links: DocLinks }) {
  const { hasRole } = useAuth()
  const canManage = canManageDocuments(hasRole as never)
  const [creating, setCreating] = useState(false)
  const [open, setOpen] = useState<ArchiveDocument | null>(null)
  const params = { asset_id: links.asset_id ?? undefined, wakif_id: links.wakif_id ?? undefined, transaction_id: links.transaction_id ?? undefined, limit: 50 }
  const q = useQuery({ queryKey: queryKeys.documents(params), queryFn: () => documentsApi.list(params) })
  const items: ArchiveDocument[] = normalizeList(q.data)

  return (
    <div className="flex flex-col gap-3">
      {canManage ? (
        <div>
          <Button size="sm" variant="outline" onClick={() => setCreating(true)}>
            <PlusIcon data-icon="inline-start" />
            Unggah Dokumen
          </Button>
        </div>
      ) : null}

      {q.isLoading ? (
        <Skeleton className="h-16 w-full rounded-xl" />
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">Belum ada dokumen di arsip.</p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {items.map((d) => {
            const c = categoryMeta(d.category)
            return (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => setOpen(d)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-accent/50 focus-visible:bg-accent/50"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <c.icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">{d.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {d.doc_number} · {c.short} · {formatBytes(d.file_size)}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDate(d.doc_date ?? d.created_at)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        {creating ? <DocumentFormDialog defaults={links} lockLinks onDone={() => setCreating(false)} /> : null}
      </Dialog>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        {open ? <DocumentDetailDialog doc={open} onClose={() => setOpen(null)} /> : null}
      </Dialog>
    </div>
  )
}
