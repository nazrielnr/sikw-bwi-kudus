import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowDownIcon, ArrowUpIcon, FileTextIcon, Loader2Icon, PencilIcon, PlusIcon, SaveIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/auth/auth-context"
import { Amount } from "@/components/shared/Amount"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { DataState } from "@/components/shared/DataState"
import { DetailLayout, DetailSection } from "@/components/shared/DetailLayout"
import { FormDialogContent } from "@/components/shared/FormDialog"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatList, StatRow } from "@/components/shared/StatList"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog } from "@/components/ui/dialog"
import { Field, FieldControl, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { formatDateTime } from "@/lib/format"
import { ApiClientError, calkApi, normalizeList, reportsApi } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import type { CalkNote } from "@/types"

const MAX_CONTENT = 20000

export default function NotesPage() {
  const queryClient = useQueryClient()
  const { hasRole } = useAuth()
  const canEdit = hasRole("admin", "bendahara")

  const [editing, setEditing] = useState<CalkNote | "new" | null>(null)
  const [deleting, setDeleting] = useState<CalkNote | null>(null)

  const notes = useQuery({ queryKey: queryKeys.calk, queryFn: () => calkApi.list() })
  const summary = useQuery({ queryKey: queryKeys.reportNotes, queryFn: () => reportsApi.notes() })
  const items: CalkNote[] = normalizeList(notes.data)

  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.calk })
  const fail = (e: unknown, fallback: string) => toast.error(e instanceof ApiClientError ? e.message : fallback)

  const moveMutation = useMutation({
    mutationFn: ({ id, dir }: { id: number; dir: "up" | "down" }) => calkApi.move(id, dir),
    onSuccess: refresh,
    onError: (e) => fail(e, "Gagal mengubah urutan"),
  })
  const deleteMutation = useMutation({
    mutationFn: (id: number) => calkApi.remove(id),
    onSuccess: () => {
      toast.success("Catatan dihapus")
      setDeleting(null)
      refresh()
    },
    onError: (e) => fail(e, "Gagal menghapus catatan"),
  })

  const s = summary.data

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Catatan atas Laporan Keuangan (CALK)"
        description="Penjelasan, kebijakan akuntansi, dan rincian pos laporan keuangan SIKW-BWI Kudus."
        actions={
          canEdit ? (
            <Button onClick={() => setEditing("new")}>
              <PlusIcon data-icon="inline-start" />
              Tambah Catatan
            </Button>
          ) : null
        }
      />

      {s ? (
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Otomatis</CardTitle>
            <CardDescription>Dihitung dari jurnal terposting sampai hari ini</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <StatList>
              <StatRow label="Total pendapatan">
                <Amount value={s.pendapatan} colored="penerimaan" />
              </StatRow>
              <StatRow label="Total beban">
                <Amount value={s.beban} colored="pengeluaran" />
              </StatRow>
              <StatRow label="Surplus / defisit" total>
                <Amount value={s.surplus_defisit} signed colored={s.surplus_defisit >= 0 ? "penerimaan" : "pengeluaran"} />
              </StatRow>
            </StatList>
            <p className="rounded-xl bg-muted/60 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">Kebijakan akuntansi. </span>
              {s.accounting_policy}
            </p>
          </CardContent>
        </Card>
      ) : null}

      <DataState
        framed
        isLoading={notes.isLoading}
        isError={notes.isError}
        error={notes.error}
        onRetry={() => notes.refetch()}
        isEmpty={items.length === 0}
        emptyIcon={<FileTextIcon />}
        emptyTitle="Belum ada catatan"
        emptyDescription={
          canEdit
            ? "Tambahkan catatan pertama, misalnya kebijakan akuntansi atau rincian pos aset."
            : "Catatan atas laporan keuangan akan tampil di sini."
        }
        rows={3}
      >
        <div className="flex flex-col gap-4">
          {items.map((note, idx) => (
            <Card key={note.id}>
              <CardHeader className="grid-cols-[1fr_auto] items-start">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <CardTitle className="text-base [overflow-wrap:anywhere]">
                      {idx + 1}. {note.title}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Diperbarui {formatDateTime(note.updated_at)}
                      {note.updated_by_name ? ` oleh ${note.updated_by_name}` : ""}
                    </CardDescription>
                  </div>
                </div>
                {canEdit ? (
                  <div className="flex items-center gap-0.5 print:hidden">
                    <Button variant="ghost" size="icon-sm" aria-label="Naikkan" disabled={idx === 0 || moveMutation.isPending} onClick={() => moveMutation.mutate({ id: note.id, dir: "up" })}>
                      <ArrowUpIcon />
                    </Button>
                    <Button variant="ghost" size="icon-sm" aria-label="Turunkan" disabled={idx === items.length - 1 || moveMutation.isPending} onClick={() => moveMutation.mutate({ id: note.id, dir: "down" })}>
                      <ArrowDownIcon />
                    </Button>
                    <Button variant="ghost" size="icon-sm" aria-label="Ubah catatan" onClick={() => setEditing(note)}>
                      <PencilIcon />
                    </Button>
                    <Button variant="ghost" size="icon-sm" aria-label="Hapus catatan" className="text-destructive hover:text-destructive" onClick={() => setDeleting(note)}>
                      <Trash2Icon />
                    </Button>
                  </div>
                ) : null}
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/85 [overflow-wrap:anywhere]">{note.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </DataState>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        {editing !== null ? (
          <NoteForm
            key={editing === "new" ? "new" : editing.id}
            note={editing === "new" ? null : editing}
            onDone={() => {
              setEditing(null)
              refresh()
            }}
          />
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Hapus catatan?"
        description={deleting ? `Catatan "${deleting.title}" akan dihapus. Tindakan ini tercatat di audit trail.` : ""}
        pending={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </div>
  )
}

function NoteForm({ note, onDone }: { note: CalkNote | null; onDone: () => void }) {
  const [title, setTitle] = useState(note?.title ?? "")
  const [content, setContent] = useState(note?.content ?? "")
  const [error, setError] = useState<string | null>(null)

  const save = useMutation({
    mutationFn: () => {
      const data = { title: title.trim(), content: content.trim() }
      return note ? calkApi.update(note.id, data) : calkApi.create(data)
    },
    onSuccess: () => {
      toast.success(note ? "Catatan diperbarui" : "Catatan ditambahkan")
      onDone()
    },
    onError: (e) => setError(e instanceof ApiClientError ? e.message : "Gagal menyimpan catatan"),
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim() === "") return setError("Judul wajib diisi")
    if (content.trim() === "") return setError("Isi catatan wajib diisi")
    setError(null)
    save.mutate()
  }

  return (
    <FormDialogContent title={note ? "Ubah Catatan" : "Catatan Baru"}>
      <form onSubmit={submit} noValidate>
        <DetailLayout
          noPrint
          eyebrow="CALK"
          title={note ? "Ubah Catatan" : "Catatan Baru"}
          description="Tulis penjelasan atas pos laporan keuangan, misalnya kebijakan akuntansi, rincian aset, atau pos yang perlu dijelaskan."
          actions={
            <>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? <Loader2Icon className="animate-spin" data-icon="inline-start" /> : <SaveIcon data-icon="inline-start" />}
                Simpan Catatan
              </Button>
              <Button type="button" variant="ghost" onClick={onDone} disabled={save.isPending}>
                Batal
              </Button>
            </>
          }
        >
          <DetailSection title="Isi Catatan" first>
            <FieldGroup>
              <Field data-invalid={error && title.trim() === "" ? true : undefined}>
                <FieldLabel htmlFor="calk-title">Judul</FieldLabel>
                <FieldControl>
                  <Input id="calk-title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="Misal: Kebijakan Akuntansi" />
                </FieldControl>
              </Field>
              <Field data-invalid={error && content.trim() === "" ? true : undefined}>
                <FieldLabel htmlFor="calk-content">Isi</FieldLabel>
                <FieldControl>
                  <Textarea id="calk-content" rows={11} value={content} maxLength={MAX_CONTENT} onChange={(e) => setContent(e.target.value)} placeholder="Tulis penjelasan lengkap. Baris baru dipertahankan." />
                </FieldControl>
                <FieldDescription className="tabular-nums">
                  {content.length.toLocaleString("id-ID")} / {MAX_CONTENT.toLocaleString("id-ID")} karakter
                </FieldDescription>
              </Field>
              {error ? <FieldError>{error}</FieldError> : null}
            </FieldGroup>
          </DetailSection>
        </DetailLayout>
      </form>
    </FormDialogContent>
  )
}
