import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowDownLeftIcon, ArrowUpRightIcon, ChevronRightIcon, ClipboardCheckIcon } from "lucide-react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, XAxis, YAxis } from "recharts"
import { Amount } from "@/components/shared/Amount"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { dashboardApi, normalizeList } from "@/services/api"
import { queryKeys } from "@/services/query-keys"
import {
  formatDate,
  formatMonthLabel,
  formatRupiah,
  monthStartISO,
  todayISO,
  yearStartISO,
} from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Transaction } from "@/types"

const chartConfig = {
  penerimaan: { label: "Penerimaan", color: "oklch(0.8 0.13 75)" },
  pengeluaran: { label: "Pengeluaran", color: "oklch(1 0 0)" },
} satisfies ChartConfig

type PeriodFilter = "all" | "today" | "month" | "year"
const RANGES = [3, 6, 12] as const

const bento = "rounded-2xl"

/** 1_250_000 -> "1jt", 2_300_000_000 -> "2,3M" (Indonesian compact). */
function compactRupiah(v: number): string {
  const abs = Math.abs(v)
  if (abs >= 1e9) return `${(v / 1e9).toFixed(1).replace(".", ",")}M`
  if (abs >= 1e6) return `${Math.round(v / 1e6)}jt`
  if (abs >= 1e3) return `${Math.round(v / 1e3)}rb`
  return String(v)
}

function ArrowLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-background/40 outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ArrowUpRightIcon className="size-4" />
    </Link>
  )
}

/** Segmented tick meter, like the "health score" pill. */
function SegmentMeter({ value, label }: { value: number; label: string }) {
  const total = 14
  const filled = Math.round((Math.min(Math.max(value, 0), 100) / 100) * total)
  return (
    <div className="flex items-center gap-3 rounded-full bg-muted/70 py-2 pr-4 pl-3 text-sm">
      <div className="flex h-4 items-center gap-[3px]" aria-hidden>
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={cn("h-full w-[2px] rounded-full", i < filled ? "bg-gold" : "bg-foreground/15")}
          />
        ))}
      </div>
      <span className="font-medium tabular-nums">{Math.round(value)}</span>
      <span className="hidden text-muted-foreground sm:inline">{label}</span>
    </div>
  )
}

/** Inline style so axis labels stay white on the orange card (beats ChartContainer's muted fill). */
const AXIS_TICK = { style: { fill: "rgb(255 255 255 / 0.95)", fontSize: 12, fontWeight: 500 } }

const TOOLTIP_CLASS = "min-w-48 rounded-xl border-0 bg-black px-3 py-2.5 text-white shadow-xl [&_.font-medium]:text-white"

/** Dark tooltip row: colour dot, label, and rupiah value (readable on black). */
function tooltipRow(value: unknown, name: unknown, item: { color?: string }) {
  const key = String(name)
  const label = (chartConfig as Record<string, { label?: string }>)[key]?.label ?? key
  return (
    <div className="flex w-full items-center gap-2">
      <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: item.color }} />
      <span className="text-white/70">{label}</span>
      <span className="ml-auto pl-4 font-medium text-white tabular-nums">{formatRupiah(Number(value))}</span>
    </div>
  )
}

function Tile({ label, value, loading, accent }: { label: string; value: string; loading: boolean; accent: string }) {
  return (
    <div className="flex h-full min-h-16 min-w-0 flex-col justify-center gap-1 rounded-xl bg-muted/70 px-3 py-2.5 ring-1 ring-foreground/5">
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="h-3.5 w-0.5 shrink-0 rounded-full" style={{ background: accent }} />
        <span className="truncate">{label}</span>
      </span>
      {loading ? (
        <Skeleton className="h-7 w-28" />
      ) : (
        <span className="text-[0.95rem] font-medium tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-base xl:text-lg">
          {value}
        </span>
      )}
    </div>
  )
}

function Gauge({ ratio }: { ratio: number }) {
  const r = 80
  const len = Math.PI * r
  const clamped = Math.min(Math.max(ratio, 0), 1)
  const theta = Math.PI * (1 - clamped)
  const kx = 100 + r * Math.cos(theta)
  const ky = 100 - r * Math.sin(theta)
  const arc = `M ${100 - r} 100 A ${r} ${r} 0 0 1 ${100 + r} 100`
  return (
    <svg viewBox="0 0 200 112" className="w-full" role="img" aria-label={`Rasio ${Math.round(clamped * 100)} persen`}>
      <defs>
        <pattern id="gauge-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="5" height="5" fill="var(--muted)" />
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--foreground)" strokeOpacity="0.18" strokeWidth="1.2" />
        </pattern>
      </defs>
      <path d={arc} fill="none" stroke="url(#gauge-hatch)" strokeWidth={22} strokeLinecap="round" />
      <path
        d={arc}
        fill="none"
        stroke="var(--chart-4)"
        strokeWidth={22}
        strokeLinecap="round"
        strokeDasharray={`${len * clamped} ${len}`}
      />
      <circle cx={kx} cy={ky} r={7} fill="var(--foreground)" stroke="var(--card)" strokeWidth={3} />
    </svg>
  )
}

const BAR_STYLES = [
  { bg: "var(--primary)", fg: "var(--primary-foreground)" },
  { bg: "oklch(0.8 0.13 75)", fg: "oklch(0.22 0.004 285)" },
  { bg: "var(--foreground)", fg: "var(--background)" },
  { bg: "oklch(0.62 0.006 285)", fg: "oklch(0.99 0 0)" },
  { bg: "oklch(0.6 0.02 120)", fg: "oklch(0.99 0 0)" },
]

export default function DashboardPage() {
  const [period, setPeriod] = useState<PeriodFilter>("all")
  const [months, setMonths] = useState<(typeof RANGES)[number]>(12)

  const summary = useQuery({ queryKey: queryKeys.dashboardSummary, queryFn: () => dashboardApi.summary() })
  const recent = useQuery({ queryKey: queryKeys.dashboardTransactions(10), queryFn: () => dashboardApi.transactions(10) })
  const cashFlow = useQuery({ queryKey: queryKeys.dashboardCashFlow(months), queryFn: () => dashboardApi.cashFlow(months) })
  const assetsDist = useQuery({ queryKey: queryKeys.dashboardAssets, queryFn: () => dashboardApi.assets() })

  const periodLabel =
    period === "all" ? "Semua" : period === "today" ? "Hari Ini" : period === "month" ? "Bulan Ini" : "Tahun Ini"
  const periodDateFrom =
    period === "all" ? "" : period === "today" ? todayISO() : period === "month" ? monthStartISO() : yearStartISO()

  const recentItems: Transaction[] = normalizeList(recent.data)
  const filteredRecent = recentItems.filter((t) => t.transaction_date >= periodDateFrom)

  const cashFlowItems = normalizeList(cashFlow.data)
  const chartData = cashFlowItems.map((p) => ({
    month: formatMonthLabel(p.month).split(" ")[0],
    full: formatMonthLabel(p.month),
    penerimaan: p.penerimaan,
    pengeluaran: p.pengeluaran,
  }))
  const surplus = cashFlowItems.reduce((acc, p) => acc + p.penerimaan - p.pengeluaran, 0)
  const last = cashFlowItems.at(-1)
  const prev = cashFlowItems.at(-2)
  const mom = last && prev && prev.penerimaan > 0 ? ((last.penerimaan - prev.penerimaan) / prev.penerimaan) * 100 : null

  const assetItems = normalizeList(assetsDist.data)
  const totalValue = assetItems.reduce((a, x) => a + x.total_value, 0)
  const totalCount = assetItems.reduce((a, x) => a + x.count, 0)
  const bars = assetItems.map((a) => ({
    label: a.asset_type.replace(/_/g, " "),
    share: totalValue > 0 ? (a.total_value / totalValue) * 100 : totalCount > 0 ? (a.count / totalCount) * 100 : 0,
  }))

  const sparse = chartData.length < 4

  const s = summary.data
  const loading = summary.isLoading
  const pending = s?.transaksi_menunggu_persetujuan ?? s?.pending_transactions ?? s?.pending_approval_count ?? 0
  const ratio = s && s.total_penerimaan > 0 ? s.total_pengeluaran / s.total_penerimaan : 0
  const cashRatio = s && s.total_penerimaan > 0 ? s.saldo_kas / s.total_penerimaan : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Hero */}
      <Card className={cn(bento, "gap-3 [--card-spacing:--spacing(4)]")}>
        <CardHeader className="grid-cols-[1fr_auto] items-center">
          <CardTitle className="text-base font-semibold">Ringkasan Keuangan Wakaf</CardTitle>
          <SegmentMeter value={ratio * 100} label="Rasio Penyaluran" />
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)]">
          <div className="flex flex-col gap-3 lg:pr-2">
            <div className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">Total Penerimaan</span>
              {loading ? (
                <Skeleton className="h-8 w-44" />
              ) : (
                <span className="text-2xl font-medium tracking-tight tabular-nums xl:text-3xl">
                  {formatRupiah(s?.total_penerimaan ?? 0)}
                </span>
              )}
              {s ? (
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-chart-4">{Math.round(ratio * 100)}%</span> telah disalurkan sebagai
                  pengeluaran
                </p>
              ) : null}
            </div>
            <div className="grid flex-1 grid-cols-2 auto-rows-fr gap-2">
              <Tile label="Pengeluaran" value={formatRupiah(s?.total_pengeluaran ?? 0)} loading={loading} accent="var(--chart-1)" />
              <Tile label="Saldo Kas & Bank" value={formatRupiah(s?.saldo_kas ?? 0)} loading={loading} accent="var(--chart-2)" />
              <Tile label="Aset Wakaf" value={formatRupiah(s?.total_aset_wakaf ?? 0)} loading={loading} accent="var(--chart-4)" />
              <Tile label="Menunggu Persetujuan" value={`${pending} transaksi`} loading={loading} accent="var(--foreground)" />
            </div>
          </div>

          <div className="flex flex-col gap-2 overflow-hidden rounded-3xl relative bg-gradient-to-br from-[oklch(0.34_0.004_285)] via-[oklch(0.27_0.004_285)] to-[oklch(0.22_0.004_285)] p-4 text-white shadow-[inset_0_1px_0_oklch(1_0_0/0.14)] ring-1 ring-[oklch(0.8_0.13_75/0.35)] before:pointer-events-none before:absolute before:-top-24 before:-right-16 before:size-64 before:rounded-full before:bg-[oklch(0.8_0.13_75/0.16)] before:blur-3xl">
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-medium text-white/90">Surplus Arus Kas</span>
              <div className="flex items-center gap-1 text-xs" role="tablist" aria-label="Rentang waktu">
                {RANGES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={months === m}
                    onClick={() => setMonths(m)}
                    className={cn(
                      "rounded-md px-2 py-1 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/70",
                      months === m ? "text-white underline decoration-2 underline-offset-[6px]" : "text-white/70 hover:text-white",
                    )}
                  >
                    {m}B
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {cashFlow.isLoading ? (
                <Skeleton className="h-10 w-48 bg-white/20" />
              ) : (
                <span className="text-2xl font-medium tracking-tight tabular-nums xl:text-3xl">{formatRupiah(surplus)}</span>
              )}
              {mom !== null ? (
                <span className="flex items-center gap-1 rounded-full bg-[oklch(0.8_0.13_75)] px-2 py-0.5 text-xs font-semibold text-[oklch(0.22_0.004_285)]">
                  {mom >= 0 ? <ArrowUpRightIcon className="size-3" /> : <ArrowDownLeftIcon className="size-3" />}
                  {Math.abs(mom).toFixed(1).replace(".", ",")}% bln ini
                </span>
              ) : null}
            </div>
            {cashFlow.isLoading ? (
              <Skeleton className="mt-1 h-44 bg-white/15" />
            ) : chartData.length === 0 ? (
              <p className="m-auto text-sm text-white/80">Belum ada data arus kas.</p>
            ) : (
              <ChartContainer
                config={chartConfig}
                className="mt-1 aspect-auto h-44 w-full"
              >
                {sparse ? (
                  <BarChart data={chartData} margin={{ left: 0, right: 4, top: 8 }} barGap={6}>
                  <CartesianGrid vertical={false} stroke="rgb(255 255 255 / 0.18)" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} tick={AXIS_TICK} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={compactRupiah} tick={AXIS_TICK} width={44} />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent className={TOOLTIP_CLASS} formatter={tooltipRow} labelFormatter={(_, p) => p?.[0]?.payload?.full} />}
                  />
                  <Bar dataKey="penerimaan" fill="var(--color-penerimaan)" radius={[8, 8, 0, 0]} maxBarSize={44} activeBar={{ fillOpacity: 0.85 }} />
                  <Bar dataKey="pengeluaran" fill="var(--color-pengeluaran)" radius={[8, 8, 0, 0]} maxBarSize={44} activeBar={{ fillOpacity: 0.85 }} />
                </BarChart>
                ) : (
                  <AreaChart data={chartData} margin={{ left: 0, right: 4, top: 8 }}>
                    <defs>
                      <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                        <line x1="0" y1="0" x2="0" y2="6" stroke="rgb(255 255 255 / 0.35)" strokeWidth="1.5" />
                      </pattern>
                    </defs>
                    <CartesianGrid horizontal={false} stroke="rgb(255 255 255 / 0.14)" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} tick={AXIS_TICK} />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={compactRupiah} tick={AXIS_TICK}
                      width={44}
                    />
                    <ChartTooltip
                      cursor={{ stroke: "rgb(255 255 255 / 0.5)" }}
                      content={<ChartTooltipContent className={TOOLTIP_CLASS} formatter={tooltipRow} labelFormatter={(_, p) => p?.[0]?.payload?.full} />}
                    />
                    <Area
                      dataKey="penerimaan"
                      type="monotone"
                      stroke="var(--color-penerimaan)"
                      strokeWidth={2.5}
                      fill="url(#hatch)"
                      activeDot={{ r: 5, fill: "#fff", stroke: "var(--color-penerimaan)" }}
                    />
                    <Line
                      dataKey="pengeluaran"
                      type="monotone"
                      stroke="var(--color-pengeluaran)"
                      strokeWidth={1.75}
                      strokeDasharray="4 4"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                )}
              </ChartContainer>
            )}
            <div className="flex gap-4 text-xs text-white/80">
              <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-[oklch(0.8_0.13_75)]" />Penerimaan</span>
              <span className="flex items-center gap-1.5"><span className={cn("h-0.5 w-4 rounded", sparse ? "bg-white" : "border-t border-dashed border-white")} />Pengeluaran</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Latest strip */}
      <Card className={cn(bento, "py-0")}>
        <CardContent className="flex items-stretch gap-0 overflow-x-auto px-2 py-3 md:px-4">
          <div className="flex shrink-0 items-center border-r pr-5 pl-3 text-sm text-muted-foreground">Terbaru</div>
          {recent.isLoading ? (
            <div className="flex flex-1 gap-6 px-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-52" />
              ))}
            </div>
          ) : recentItems.length === 0 ? (
            <p className="flex items-center px-5 text-sm text-muted-foreground">Belum ada transaksi.</p>
          ) : (
            recentItems.slice(0, 4).map((t) => {
              const inflow = t.transaction_type === "penerimaan"
              return (
                <Link
                  key={t.id}
                  to={`/transactions/${t.id}`}
                  className="flex min-w-60 flex-1 items-center gap-3 border-r px-5 py-2 outline-none transition-colors first:border-l-0 hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-full",
                      inflow ? "bg-chart-4/15 text-chart-4" : "bg-gold/20 text-[oklch(0.5_0.1_80)] dark:text-gold",
                    )}
                  >
                    {inflow ? <ArrowDownLeftIcon className="size-5" /> : <ArrowUpRightIcon className="size-5" />}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-xs text-muted-foreground">{t.transaction_number}</span>
                    <span className="flex items-center gap-2 text-sm">
                      <span className="truncate">{t.description}</span>
                    </span>
                    <Amount value={t.amount} colored={inflow ? "penerimaan" : "pengeluaran"} />
                  </span>
                </Link>
              )
            })
          )}
          <Link
            to="/penerimaan"
            aria-label="Lihat semua penerimaan"
            className="ml-2 flex size-10 shrink-0 items-center justify-center self-center rounded-full border bg-background/40 outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ChevronRightIcon className="size-4" />
          </Link>
        </CardContent>
      </Card>

      {/* Bottom bento */}
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr]">
        <Card className={bento}>
          <CardHeader>
            <CardTitle className="font-medium">Komposisi Aset Wakaf</CardTitle>
            <CardDescription>Porsi nilai per jenis aset</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            {assetsDist.isLoading ? (
              <Skeleton className="h-48 w-full flex-1" />
            ) : bars.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">Belum ada data aset.</p>
            ) : (
              <div className="flex flex-1 gap-3">
                {bars.map((b, i) => {
                  const st = BAR_STYLES[i % BAR_STYLES.length]
                  const h = Math.max(b.share, 6)
                  const short = h < 24
                  return (
                    <div key={b.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                      <div className="bg-hatch relative min-h-44 w-full flex-1 overflow-hidden rounded-xl bg-muted/60 text-muted-foreground">
                        <div
                          className="absolute inset-x-0 bottom-0 rounded-xl p-2.5 text-sm font-medium tabular-nums transition-[height] duration-500"
                          style={{ height: `${h}%`, background: st.bg, color: st.fg }}
                        >
                          {short ? null : `${Math.round(b.share)}%`}
                        </div>
                        {short ? (
                          <span
                            className="absolute left-2.5 text-sm font-medium text-foreground tabular-nums"
                            style={{ bottom: `calc(${h}% + 6px)` }}
                          >
                            {Math.round(b.share)}%
                          </span>
                        ) : null}
                      </div>
                      <span className="w-full truncate text-center text-xs text-muted-foreground capitalize">{b.label}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className={bento}>
          <CardHeader className="grid-cols-[1fr_auto]">
            <div className="flex flex-col gap-1">
              <CardTitle className="font-medium">Ketersediaan Kas</CardTitle>
              <CardDescription>Saldo kas dibanding total penerimaan</CardDescription>
            </div>
            <ArrowLink to="/reports/cash-flow" label="Buka laporan arus kas" />
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-2">
            <div className="text-5xl font-medium tracking-tight tabular-nums">
              {Math.round(Math.min(cashRatio, 1) * 100)}
              <span className="ml-1 text-xl text-muted-foreground">/100</span>
            </div>
            <div className="px-2">
              <Gauge ratio={cashRatio} />
            </div>
          </CardContent>
        </Card>

        <Card className={bento}>
          <CardHeader className="grid-cols-[1fr_auto] items-center">
            <CardTitle className="flex items-center gap-2 font-medium">
              <ClipboardCheckIcon className="size-4 text-primary" />
              Persetujuan
            </CardTitle>
            <ArrowLink to="/persetujuan" label="Buka persetujuan transaksi" />
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-6">
            <p className="text-sm leading-relaxed text-secondary-foreground/80">
              {pending > 0 ? (
                <>
                  Ada <strong className="text-foreground">{pending} transaksi</strong> menunggu persetujuan. Tinjau
                  agar dapat segera diposting ke jurnal.
                </>
              ) : (
                "Tidak ada transaksi yang tertunda. Semua sudah ditinjau."
              )}
            </p>
            <span className="w-fit rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">
              {s?.jumlah_wakif != null ? `${s.jumlah_wakif} wakif terdaftar` : "Ringkasan terkini"}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Recent table */}
      <Card className={bento}>
        <CardHeader className="sm:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-1">
            <CardTitle>Riwayat Transaksi</CardTitle>
            <CardDescription>5 transaksi terakhir — {periodLabel.toLowerCase()}</CardDescription>
          </div>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as PeriodFilter)}>
            <TabsList>
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="today">Hari Ini</TabsTrigger>
              <TabsTrigger value="month">Bulan Ini</TabsTrigger>
              <TabsTrigger value="year">Tahun Ini</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {recent.isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : filteredRecent.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              Belum ada transaksi pada periode {periodLabel.toLowerCase()}.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nomor</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Deskripsi</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecent.slice(0, 5).map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>
                      <Link to={`/transactions/${t.id}`} className="font-medium text-primary underline-offset-4 hover:underline">
                        {t.transaction_number}
                      </Link>
                    </TableCell>
                    <TableCell>{formatDate(t.transaction_date)}</TableCell>
                    <TableCell className="max-w-64 truncate">{t.description}</TableCell>
                    <TableCell className="text-muted-foreground">{t.category?.name ?? "-"}</TableCell>
                    <TableCell className="text-right">
                      <Amount value={t.amount} colored={t.transaction_type === "penerimaan" ? "penerimaan" : "pengeluaran"} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={t.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <div className="flex justify-end px-5 py-3">
            <Link
              to="/penerimaan"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Lihat semua transaksi
              <ChevronRightIcon className="size-4" />
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
