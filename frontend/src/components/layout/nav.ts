import {
  ActivityIcon,
  BanknoteIcon,
  BookOpenIcon,
  Building2Icon,
  ArchiveIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  HandCoinsIcon,
  LandmarkIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  type LucideIcon,
  PiggyBankIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldCheckIcon,
  ScaleIcon,
  TableIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react"
import type { Role } from "@/types"

export interface NavLeaf {
  title: string
  url: string
  icon: LucideIcon
  roles: Role[]
}

export interface NavSection {
  label: string
  /** Direct link (no dropdown). */
  leaf?: NavLeaf
  items?: NavLeaf[]
  /** Extra path prefixes that should mark this section active. */
  extraPrefixes?: string[]
}

const ALL: Role[] = ["admin", "bendahara", "pengelola_aset", "pemeriksa", "pimpinan"]

const FIN: Role[] = ["admin", "bendahara", "pemeriksa", "pimpinan"]
const BOOKS: Role[] = ["admin", "bendahara", "pemeriksa"]

/** Dikelompokkan menurut alur kerja: ringkasan → operasional → pembukuan → pelaporan → sistem. */
export const NAV: NavSection[] = [
  {
    label: "Utama",
    items: [
      { title: "Dashboard", url: "/", icon: LayoutDashboardIcon, roles: ALL },
      { title: "Persetujuan", url: "/persetujuan", icon: ClipboardCheckIcon, roles: ["admin", "pemeriksa", "pimpinan"] },
    ],
  },
  {
    label: "Operasional",
    extraPrefixes: ["/transactions"],
    items: [
      { title: "Penerimaan", url: "/penerimaan", icon: HandCoinsIcon, roles: FIN },
      { title: "Pengeluaran", url: "/pengeluaran", icon: BanknoteIcon, roles: FIN },
      { title: "Wakif", url: "/wakif", icon: UsersIcon, roles: BOOKS },
      { title: "Aset Wakaf", url: "/assets", icon: LandmarkIcon, roles: ["admin", "pengelola_aset", "pemeriksa"] },
      { title: "Arsip Dokumen", url: "/arsip", icon: ArchiveIcon, roles: ALL },
    ],
  },
  {
    label: "Pembukuan",
    items: [
      { title: "Jurnal Umum", url: "/journals", icon: BookOpenIcon, roles: BOOKS },
      { title: "Buku Besar", url: "/ledger", icon: ScrollTextIcon, roles: BOOKS },
      { title: "Neraca Saldo", url: "/trial-balance", icon: ScaleIcon, roles: BOOKS },
      { title: "Kertas Kerja", url: "/reports/worksheet", icon: TableIcon, roles: BOOKS },
      { title: "Bagan Akun", url: "/accounts", icon: LibraryIcon, roles: BOOKS },
    ],
  },
  {
    label: "Laporan Keuangan",
    items: [
      { title: "Posisi Keuangan", url: "/reports/financial-position", icon: Building2Icon, roles: FIN },
      { title: "Aktivitas", url: "/reports/activities", icon: ActivityIcon, roles: FIN },
      { title: "Arus Kas", url: "/reports/cash-flow", icon: WalletIcon, roles: FIN },
      { title: "Rincian Aset Wakaf", url: "/reports/waqf-assets", icon: LandmarkIcon, roles: FIN },
      { title: "Perubahan Aset Kelolaan", url: "/reports/managed-assets", icon: PiggyBankIcon, roles: FIN },
      { title: "CALK", url: "/reports/notes", icon: FileTextIcon, roles: FIN },
    ],
  },
  {
    label: "Sistem",
    items: [
      { title: "Audit Trail", url: "/audit-logs", icon: ShieldCheckIcon, roles: ["admin", "pemeriksa"] },
      { title: "Pengguna", url: "/users", icon: UsersIcon, roles: ["admin"] },
      { title: "Pengaturan", url: "/settings", icon: SettingsIcon, roles: ALL },
    ],
  },
]

export interface VisibleSection extends Omit<NavSection, "items" | "leaf"> {
  leaf?: NavLeaf
  items?: NavLeaf[]
}

export function visibleNav(role: Role): VisibleSection[] {
  const out: VisibleSection[] = []
  for (const s of NAV) {
    if (s.leaf) {
      if (s.leaf.roles.includes(role)) out.push(s)
    } else {
      const items = (s.items ?? []).filter((i) => i.roles.includes(role))
      if (items.length) out.push({ ...s, items })
    }
  }
  return out
}

export function isSectionActive(s: VisibleSection, pathname: string): boolean {
  const urls = s.leaf ? [s.leaf.url] : (s.items ?? []).map((i) => i.url)
  const hit = (u: string) => (u === "/" ? pathname === "/" : pathname === u || pathname.startsWith(u + "/"))
  return urls.some(hit) || (s.extraPrefixes ?? []).some(hit)
}
