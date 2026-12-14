import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2Icon, PlusIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { accountsApi, ApiClientError, normalizeList, transactionCategoriesApi } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import type { TransactionCategory, TransactionType } from "@/types"

interface Props {
  transactionType: TransactionType
  /** Dipanggil setelah kategori berhasil dibuat (mis. untuk langsung memilihnya di form). */
  onCreated?: (category: TransactionCategory) => void
  /** Tampilan tombol pemicu. */
  variant?: "outline" | "ghost" | "default"
  size?: "sm" | "xs" | "default"
}

/**
 * Tombol + dialog "Tambah Kategori". Penerimaan memakai akun pendapatan,
 * pengeluaran memakai akun beban — akun inilah yang dipakai jurnal otomatis.
 * Sengaja tanpa elemen <form> agar aman dipakai di dalam form transaksi.
 */
export function CategoryAddButton({ transactionType, onCreated, variant = "outline", size = "sm" }: Props) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [accountId, setAccountId] = useState("")
  const [description, setDescription] = useState("")
  const [touched, setTouched] = useState(false)

  const isPenerimaan = transactionType === "penerimaan"
  const accountType = isPenerimaan ? "pendapatan" : "beban"

  const accounts = useQuery({
    queryKey: queryKeys.accounts({ account_type: accountType, is_active: true }),
    queryFn: () => accountsApi.list({ account_type: accountType, is_active: "true" }),
    enabled: open,
  })
  const accountItems = normalizeList(accounts.data)

  const nameError = touched && name.trim().length === 0 ? "Nama kategori wajib diisi" : null
  const accountError = touched && !accountId ? "Akun default wajib dipilih" : null

  const reset = () => {
    setName("")
    setAccountId("")
    setDescription("")
    setTouched(false)
  }

  const mutation = useMutation({
    mutationFn: () =>
      transactionCategoriesApi.create({
        name: name.trim(),
        transaction_type: transactionType,
        default_account_id: Number(accountId),
        description: description.trim() || null,
      }),
    onSuccess: (created) => {
      toast.success(`Kategori "${created.name}" berhasil ditambahkan`)
      queryClient.invalidateQueries({ queryKey: ["categories"] })
      onCreated?.(created)
      setOpen(false)
      reset()
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menambahkan kategori")
    },
  })

  const submit = () => {
    setTouched(true)
    if (name.trim().length === 0 || !accountId) return
    mutation.mutate()
  }

  return (
    <>
      <Button type="button" size={size} variant={variant} onClick={() => setOpen(true)}>
        <PlusIcon data-icon="inline-start" />
        Tambah Kategori
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) reset()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Kategori {isPenerimaan ? "Penerimaan" : "Pengeluaran"} Baru</DialogTitle>
            <DialogDescription>
              Kategori muncul di pilihan form dan filter {isPenerimaan ? "penerimaan" : "pengeluaran"}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Field data-invalid={nameError ? true : undefined}>
              <FieldLabel htmlFor="category-name">Nama Kategori</FieldLabel>
              <FieldControl>
                <Input
                  id="category-name"
                  placeholder={isPenerimaan ? "mis. Infaq Jumat" : "mis. Beban Air"}
                  maxLength={200}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      submit()
                    }
                  }}
                />
              </FieldControl>
              {nameError ? <FieldError errors={[{ message: nameError }]} /> : null}
            </Field>
            <Field data-invalid={accountError ? true : undefined}>
              <FieldLabel>Akun Default ({isPenerimaan ? "Pendapatan" : "Beban"})</FieldLabel>
              <FieldControl>
                <Select value={accountId} onValueChange={(v) => setAccountId(v ?? "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={accounts.isLoading ? "Memuat akun..." : "Pilih akun"} />
                  </SelectTrigger>
                  <SelectContent>
                    {accountItems.map((a) => (
                      <SelectItem key={a.id} value={String(a.id)}>
                        {a.code} — {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FieldControl>
              <FieldDescription>Akun yang dipakai otomatis saat jurnal transaksi dibuat.</FieldDescription>
              {accountError ? <FieldError errors={[{ message: accountError }]} /> : null}
            </Field>
            <Field>
              <FieldLabel htmlFor="category-desc">Keterangan (opsional)</FieldLabel>
              <FieldControl>
                <Input
                  id="category-desc"
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </FieldControl>
            </Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="button" onClick={submit} disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2Icon className="animate-spin" data-icon="inline-start" /> : null}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
