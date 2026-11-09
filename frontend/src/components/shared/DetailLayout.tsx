import type { ReactNode } from "react"
import { PrintButton } from "@/components/shared/PrintButton"
import { cn } from "@/lib/utils"

interface DetailLayoutProps {
  /** Label kecil di atas judul, mis. "Jurnal Umum". */
  eyebrow?: string
  title: string
  badge?: ReactNode
  /** Angka/nilai utama yang paling penting untuk data ini. */
  highlight?: { label: string; value: string; tone?: "in" | "out" | "neutral" }
  /** Keterangan singkat (boleh panjang) di bawah angka utama. */
  description?: string | null
  /** Identitas ringkas, ditampilkan sebagai daftar label/nilai di panel kiri. */
  meta?: [string, ReactNode][]
  /** Tombol aksi (ditumpuk, lebar penuh) di dasar panel kiri. */
  actions?: ReactNode
  /** Sembunyikan tombol Cetak (untuk form). */
  noPrint?: boolean
  /** Isi panel kanan: tabel, deskripsi, timeline, dan sebagainya. */
  children: ReactNode
}

const TONE = {
  in: "text-emerald-600 dark:text-emerald-400",
  out: "text-red-600 dark:text-red-400",
  neutral: "text-foreground",
}

/** Tata letak standar modal detail: panel kiri polos (identitas + aksi), panel kanan (isi). */
export function DetailLayout({ eyebrow, title, badge, highlight, description, meta, actions, noPrint, children }: DetailLayoutProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:gap-8">
      <aside className="flex min-w-0 flex-col gap-5 lg:border-r lg:pr-8 print:block">
        <div className="flex flex-col gap-2.5 pr-8 lg:pr-0">
          {eyebrow ? (
            <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase print:hidden">
              <span aria-hidden className="size-1.5 rotate-45 rounded-[2px] bg-gold" />
              {eyebrow}
            </span>
          ) : null}
          <h1 className="font-heading text-[1.65rem] leading-tight font-semibold tracking-tight [overflow-wrap:anywhere] md:text-3xl">
            {title}
          </h1>
          {badge ? <div className="w-fit">{badge}</div> : null}
        </div>

        {highlight ? (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{highlight.label}</span>
            <span
              className={cn(
                "text-3xl font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere]",
                TONE[highlight.tone ?? "neutral"],
              )}
            >
              {highlight.value}
            </span>
          </div>
        ) : null}

        {description ? (
          <p className="border-t pt-4 text-sm leading-relaxed text-foreground/80 [overflow-wrap:anywhere]">{description}</p>
        ) : null}

        {meta && meta.length > 0 ? (
          <dl className="flex flex-col gap-3 border-t pt-4 text-sm">
            {meta.map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5">
                <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{k}</dt>
                <dd className="font-medium [overflow-wrap:anywhere]">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {highlight ? (
          <dl hidden data-print-only>
            <div>
              <dt>{highlight.label}</dt>
              <dd>{highlight.value}</dd>
            </div>
          </dl>
        ) : null}

        {actions || !noPrint ? (
        <div className="mt-auto flex flex-col gap-2 border-t pt-4 print:hidden [&>a]:w-full [&>button]:h-10 [&>button]:w-full [&>button]:rounded-xl">
          {actions}
          {noPrint ? null : <PrintButton full />}
        </div>
        ) : null}
      </aside>

      <div className="flex min-w-0 flex-col gap-8">{children}</div>
    </div>
  )
}

/** Bagian di panel kanan: judul kecil + isi. `pad` memberi ruang agar tidak tertimpa tombol tutup (bagian pertama). */
export function DetailSection({
  title,
  description,
  first = false,
  children,
}: {
  title: string
  description?: string
  first?: boolean
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className={cn("flex flex-col gap-0.5", first && "pr-10")}>
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

/** Kartu pembungkus untuk tabel (penuh selebar kartu) atau isi lain. */
export function DetailCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-2xl border bg-card", className)}>{children}</div>
}

/** Daftar baris label (kiri) – nilai (kanan) untuk rincian. */
export function DetailRows({ children }: { children: ReactNode }) {
  return <dl className="divide-y rounded-2xl border bg-card px-5 text-sm">{children}</dl>
}

export function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium [overflow-wrap:anywhere]">{value}</dd>
    </div>
  )
}

/** Teks panjang (deskripsi, catatan) yang nyaman dibaca. */
export function DetailProse({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card px-5 py-4 text-sm leading-relaxed whitespace-pre-line text-foreground/85 [overflow-wrap:anywhere]">
      {children}
    </div>
  )
}
