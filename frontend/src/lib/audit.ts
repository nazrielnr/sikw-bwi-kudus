import { categoryMeta } from "@/lib/archive"
import { formatRupiah } from "@/lib/format"
import type { AuditLog } from "@/types"

export type Tone = "create" | "update" | "delete" | "approve" | "neutral"

export interface ActionMeta {
  label: string
  group: string
  tone: Tone
}

/** Aksi yang dicatat backend (nama dengan garis bawah) beserta label dan kelompoknya. */
export const ACTIONS: Record<string, ActionMeta> = {
  login: { label: "Masuk", group: "Akun", tone: "neutral" },
  logout: { label: "Keluar", group: "Akun", tone: "neutral" },
  change_password: { label: "Ganti kata sandi", group: "Akun", tone: "update" },
  transaction_create: { label: "Buat transaksi", group: "Transaksi", tone: "create" },
  transaction_update: { label: "Ubah transaksi", group: "Transaksi", tone: "update" },
  transaction_submit: { label: "Ajukan transaksi", group: "Transaksi", tone: "neutral" },
  transaction_approve: { label: "Setujui transaksi", group: "Transaksi", tone: "approve" },
  transaction_reject: { label: "Tolak transaksi", group: "Transaksi", tone: "delete" },
  transaction_post: { label: "Posting transaksi", group: "Transaksi", tone: "approve" },
  transaction_reverse: { label: "Batalkan transaksi", group: "Transaksi", tone: "delete" },
  journal_post: { label: "Posting jurnal", group: "Pembukuan", tone: "approve" },
  account_create: { label: "Tambah akun", group: "Pembukuan", tone: "create" },
  account_update: { label: "Ubah akun", group: "Pembukuan", tone: "update" },
  category_create: { label: "Tambah kategori", group: "Pembukuan", tone: "create" },
  category_update: { label: "Ubah kategori", group: "Pembukuan", tone: "update" },
  wakif_create: { label: "Tambah wakif", group: "Wakif", tone: "create" },
  wakif_update: { label: "Ubah wakif", group: "Wakif", tone: "update" },
  asset_create: { label: "Tambah aset", group: "Aset", tone: "create" },
  asset_update: { label: "Ubah aset", group: "Aset", tone: "update" },
  asset_document_upload: { label: "Unggah dokumen aset", group: "Arsip", tone: "create" },
  asset_document_delete: { label: "Hapus dokumen aset", group: "Arsip", tone: "delete" },
  document_upload: { label: "Unggah dokumen", group: "Arsip", tone: "create" },
  document_update: { label: "Ubah dokumen", group: "Arsip", tone: "update" },
  document_delete: { label: "Hapus dokumen", group: "Arsip", tone: "delete" },
  calk_create: { label: "Tambah catatan CALK", group: "CALK", tone: "create" },
  calk_update: { label: "Ubah catatan CALK", group: "CALK", tone: "update" },
  calk_delete: { label: "Hapus catatan CALK", group: "CALK", tone: "delete" },
  user_create: { label: "Tambah pengguna", group: "Pengguna", tone: "create" },
  user_update: { label: "Ubah pengguna", group: "Pengguna", tone: "update" },
  user_status: { label: "Ubah status pengguna", group: "Pengguna", tone: "update" },
}

export const ACTION_GROUPS = Array.from(new Set(Object.values(ACTIONS).map((a) => a.group)))

export function actionMeta(action: string): ActionMeta {
  return ACTIONS[action] ?? { label: action.replace(/_/g, " "), group: "Lainnya", tone: "neutral" }
}

export const TONE_CLASS: Record<Tone, string> = {
  create: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
  approve: "bg-sky-500/12 text-sky-800 dark:text-sky-300",
  update: "bg-amber-500/12 text-amber-800 dark:text-amber-300",
  delete: "bg-red-500/10 text-red-700 dark:text-red-300",
  neutral: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
}

export const TONE_DOT: Record<Tone, string> = {
  create: "bg-emerald-500",
  approve: "bg-sky-500",
  update: "bg-amber-500",
  delete: "bg-red-500",
  neutral: "bg-slate-400",
}

export const ENTITY_LABELS: Record<string, string> = {
  transaction: "Transaksi",
  asset: "Aset",
  asset_document: "Dokumen aset",
  wakif: "Wakif",
  account: "Akun",
  category: "Kategori",
  user: "Pengguna",
  journal: "Jurnal",
  calk: "CALK",
  document: "Dokumen",
}

const FIELD_LABELS: Record<string, string> = {
  amount: "Nominal",
  description: "Deskripsi",
  category_id: "Kategori",
  wakif_id: "Wakif",
  payment_method: "Metode pembayaran",
  transaction_date: "Tanggal transaksi",
  transaction_type: "Jenis transaksi",
  transaction_number: "Nomor transaksi",
  attachment_url: "Lampiran",
  status: "Status",
  name: "Nama",
  nik: "NIK",
  phone: "Telepon",
  email: "Email",
  address: "Alamat",
  type: "Tipe",
  role: "Peran",
  is_active: "Status aktif",
  password: "Kata sandi",
  title: "Judul",
  content: "Isi",
  category: "Kategori",
  doc_date: "Tanggal dokumen",
  doc_number: "Nomor dokumen",
  asset_id: "Aset",
  transaction_id: "Transaksi",
  asset_code: "Kode aset",
  asset_type: "Jenis aset",
  acquisition_value: "Nilai perolehan",
  acquisition_date: "Tanggal perolehan",
  acquisition_method: "Cara perolehan",
  location: "Lokasi",
  certificate_number: "No. sertifikat",
  management_status: "Status pengelolaan",
  notes: "Catatan",
  code: "Kode",
  file_name: "Nama file",
  file_size: "Ukuran file",
  journal_number: "Nomor jurnal",
  reason: "Alasan",
  default_account_id: "Akun default",
  idempotent: "Sudah pernah diposting",
}

export const fieldLabel = (k: string) => FIELD_LABELS[k] ?? k.replace(/_/g, " ")

const MONEY = new Set(["amount", "acquisition_value"])

export function formatValue(field: string, v: unknown): string {
  if (v === null || v === undefined || v === "") return "—"
  if (typeof v === "boolean") return field === "is_active" ? (v ? "Aktif" : "Nonaktif") : v ? "Ya" : "Tidak"
  if (field === "category" && typeof v === "string") return categoryMeta(v).label
  if (MONEY.has(field) && typeof v === "number") return formatRupiah(v)
  if (field === "file_size" && typeof v === "number") return formatBytes(v)
  if (field.endsWith("_id") && (typeof v === "number" || /^\d+$/.test(String(v)))) return `#${v}`
  if (typeof v === "object") return JSON.stringify(v)
  return String(v).replace(/_/g, field === "description" || field === "content" || field === "title" ? "_" : " ")
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0).replace(".", ",")} KB`
  return `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`
}

export interface ParsedDetails {
  label: string | null
  changes: { field: string; from: unknown; to: unknown }[]
  facts: [string, string][]
}

/** Membaca kolom `details` (JSON) menjadi label objek, daftar perubahan sebelum/sesudah, dan rincian lain. */
export function parseDetails(log: Pick<AuditLog, "details">): ParsedDetails {
  const out: ParsedDetails = { label: null, changes: [], facts: [] }
  if (!log.details) return out
  let raw: Record<string, unknown>
  try {
    raw = JSON.parse(log.details) as Record<string, unknown>
  } catch {
    return out
  }
  if (typeof raw.label === "string") out.label = raw.label
  const ch = raw.changes
  if (ch && typeof ch === "object") {
    for (const [field, v] of Object.entries(ch as Record<string, { from?: unknown; to?: unknown }>)) {
      out.changes.push({ field, from: v?.from ?? null, to: v?.to ?? null })
    }
  }
  const skip = new Set(["label", "changes", "fields"])
  const changedFields = new Set(out.changes.map((c) => c.field))
  for (const [k, v] of Object.entries(raw)) {
    if (skip.has(k) || changedFields.has(k) || v === null || v === undefined || v === "") continue
    out.facts.push([fieldLabel(k), formatValue(k, v)])
  }
  return out
}

/** Ringkasan satu baris untuk tabel, mis. "Nominal: Rp 1.000.000 → Rp 1.500.000 (+1)". */
export function changeSummary(d: ParsedDetails): string {
  if (d.changes.length === 0) return ""
  const c = d.changes[0]
  const base = `${fieldLabel(c.field)}: ${formatValue(c.field, c.from)} → ${formatValue(c.field, c.to)}`
  return d.changes.length > 1 ? `${base} (+${d.changes.length - 1})` : base
}

export function initials(name: string | null): string {
  return (name ?? "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}
