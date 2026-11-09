import {
  BadgeCheckIcon,
  BarChart3Icon,
  FileIcon,
  HandshakeIcon,
  LandmarkIcon,
  type LucideIcon,
  ReceiptIcon,
  ScaleIcon,
  ScrollTextIcon,
} from "lucide-react"
import type { DocumentCategory } from "@/types"

export interface CategoryMeta {
  label: string
  short: string
  icon: LucideIcon
}

export const DOC_CATEGORIES: Record<DocumentCategory, CategoryMeta> = {
  sertifikat_tanah: { label: "Sertifikat Tanah Wakaf", short: "Sertifikat", icon: LandmarkIcon },
  akta_ikrar_wakaf: { label: "Akta Ikrar Wakaf (AIW)", short: "Akta Ikrar", icon: ScrollTextIcon },
  bukti_transaksi: { label: "Bukti Transaksi", short: "Bukti", icon: ReceiptIcon },
  laporan_keuangan: { label: "Laporan Keuangan", short: "Laporan", icon: BarChart3Icon },
  penilaian_aset: { label: "Dokumen Penilaian Aset", short: "Penilaian", icon: ScaleIcon },
  kerja_sama: { label: "Dokumen Kerja Sama", short: "Kerja Sama", icon: HandshakeIcon },
  legalitas_nazhir: { label: "Legalitas Nazhir", short: "Legalitas", icon: BadgeCheckIcon },
  lainnya: { label: "Lainnya", short: "Lainnya", icon: FileIcon },
}

export const CATEGORY_KEYS = Object.keys(DOC_CATEGORIES) as DocumentCategory[]

export const categoryMeta = (c: string): CategoryMeta => DOC_CATEGORIES[c as DocumentCategory] ?? DOC_CATEGORIES.lainnya

export const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt"
export const MAX_FILE_BYTES = 10 * 1024 * 1024

export type PreviewKind = "image" | "pdf" | "none"
export function previewKind(fileName: string): PreviewKind {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? ""
  if (["jpg", "jpeg", "png", "webp"].includes(ext)) return "image"
  if (ext === "pdf") return "pdf"
  return "none"
}
