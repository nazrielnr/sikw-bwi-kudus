import React from "react"
import { T, formatRupiah } from "./theme"
import { Badge, Btn, Card, CashAreaChart, H, Money, Num, Shell, Spark, Table, type NavItem } from "./ui"

/* Navigasi sesuai nav.ts asli (diringkas, item aktif per scene) */
const NAV_GROUPS = (active: string): { label?: string; items: NavItem[] }[] => {
  const all = (label: string, icon: string, url: string, badge?: number): NavItem => ({
    label,
    icon,
    badge,
    active: active === url,
  })
  return [
    { items: [all("Dashboard", "▦", "/")] },
    {
      label: "Transaksi",
      items: [
        all("Wakif", "◍", "/wakif"),
        all("Penerimaan", "≍", "/penerimaan"),
        all("Pengeluaran", "≛", "/pengeluaran"),
        all("Persetujuan Transaksi", "✓", "/persetujuan", 3),
      ],
    },
    { items: [all("Aset Wakaf", "🏛", "/assets")] },
    {
      label: "Akuntansi",
      items: [
        all("Bagan Akun (COA)", "≡", "/accounts"),
        all("Jurnal Umum", "▤", "/journals"),
        all("Buku Besar", "▥", "/ledger"),
        all("Neraca Saldo", "▦", "/trial-balance"),
        all("Kertas Kerja", "▨", "/reports/worksheet"),
      ],
    },
    {
      label: "Laporan",
      items: [
        all("Posisi Keuangan", "▤", "/reports/financial-position"),
        all("Rincian Aset Wakaf", "▤", "/reports/waqf-assets"),
        all("Aktivitas", "◎", "/reports/activities"),
        all("Perubahan Aset Kelolaan", "▤", "/reports/managed-assets"),
        all("Arus Kas", "≍", "/reports/cash-flow"),
        all("CALK", "▤", "/reports/notes"),
      ],
    },
    {
      label: "Administrasi",
      items: [
        all("Audit Trail", "⛨", "/audit-logs"),
        all("Pengguna", "◍", "/users"),
        all("Pengaturan", "⚙", "/settings"),
      ],
    },
  ]
}

/* Data dummy konsisten */
const D = {
  penerimaan: 1_845_600_000,
  pengeluaran: 986_250_000,
  saldo: 859_350_000,
  aset: 12_740_000_000,
  pending: 3,
  surplus: 859_350_000,
  cashflow: [
    { a: 120, b: 70 },
    { a: 95, b: 88 },
    { a: 210, b: 120 },
    { a: 180, b: 105 },
    { a: 240, b: 140 },
    { a: 260, b: 175 },
    { a: 235, b: 160 },
    { a: 300, b: 190 },
  ],
}

/* ============ LOGIN (dua panel seperti LoginPage asli) ============ */
export const LoginMock: React.FC = () => (
  <div style={{ width: "100%", height: "100%", display: "grid", gridTemplateColumns: "1.05fr 1fr", fontFamily: T.font }}>
    {/* brand panel */}
    <aside
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 44,
        background: T.sidebar,
        color: T.sidebarForeground,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -90,
          bottom: -90,
          width: 380,
          height: 380,
          borderRadius: 999,
          background: "oklch(0.63 0.23 35 / 0.2)",
          filter: "blur(60px)",
        }}
      />
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: T.primary, fontWeight: 800, fontSize: 20 }}>B</div>
        <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.01em" }}>SIKW-BWI Kudus</span>
      </div>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 30, maxWidth: 420 }}>
        <h2 style={{ fontSize: 38, lineHeight: 1.15, fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>
          Amanah dikelola,
          <br />
          <span style={{ color: T.sidebarPrimary }}>transparan dilaporkan.</span>
        </h2>
        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 16, margin: 0, padding: 0 }}>
          {[
            "Pencatatan penerimaan & pengeluaran dengan alur persetujuan",
            "Laporan keuangan sesuai standar akuntansi wakaf",
            "Jejak audit lengkap dan akses berbasis peran",
          ].map((t) => (
            <li key={t} style={{ display: "flex", gap: 12, fontSize: 13.5, color: "oklch(0.18 0.005 60 / 0.8)" }}>
              <span style={{ width: 32, height: 32, borderRadius: 9, background: T.sidebarAccent, color: T.sidebarPrimary, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 14 }}>✓</span>
              <span style={{ paddingTop: 6 }}>{t}</span>
            </li>
          ))}
        </ul>
      </div>
      <p style={{ position: "relative", fontSize: 11, color: "oklch(0.18 0.005 60 / 0.5)", margin: 0 }}>© Badan Wakaf Indonesia — Perwakilan Kabupaten Kudus</p>
    </aside>
    {/* form panel */}
    <main style={{ display: "flex", alignItems: "center", justifyContent: "center", background: T.background }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 30, width: 320 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.01em", margin: 0, color: T.foreground }}>Selamat datang kembali</h1>
          <p style={{ fontSize: 13, color: T.mutedForeground, margin: 0 }}>Masuk untuk mengelola keuangan dan aset wakaf.</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: T.foreground }}>Email</span>
            <div style={{ height: 40, borderRadius: 9, border: `1px solid ${T.input}`, background: T.card, display: "flex", alignItems: "center", padding: "0 13px", fontSize: 13, color: T.mutedForeground }}>gadis@bwi-kudus.id</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: T.foreground }}>Kata Sandi</span>
            <div style={{ height: 40, borderRadius: 9, border: `1px solid ${T.input}`, background: T.card, display: "flex", alignItems: "center", padding: "0 13px", fontSize: 13, letterSpacing: 2 }}>••••••••••</div>
          </div>
          <Btn style={{ width: "100%", justifyContent: "center", height: 42, fontSize: 14, borderRadius: 10 }}>🔒 Masuk</Btn>
        </div>
        <p style={{ fontSize: 11.5, color: T.mutedForeground, textAlign: "center", margin: 0 }}>Lupa kata sandi? Hubungi administrator sistem.</p>
      </div>
    </main>
  </div>
)

/* ============ DASHBOARD (bento seperti DashboardPage asli) ============ */
export const DashboardMock: React.FC = () => (
  <Shell groups={NAV_GROUPS("/")}>
    {/* hero */}
    <Card style={{ display: "flex", flexDirection: "column", gap: 16, flexShrink: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <H size={15}>Ringkasan Keuangan Wakaf</H>
        {/* segment meter rasio penyaluran */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ display: "flex", gap: 2 }}>
            {[1, 1, 1, 1, 1, 1, 0, 0].map((f, i) => (
              <span key={i} style={{ width: 12, height: 5, borderRadius: 2, background: f ? T.chart1 : T.muted }} />
            ))}
          </div>
          <span style={{ fontSize: 11, color: T.mutedForeground }}>Rasio Penyaluran 53%</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "0.8fr 1.5fr", gap: 16 }}>
        {/* kiri: angka */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, color: T.mutedForeground }}>Total Penerimaan</span>
            <Num size={30}>{formatRupiah(D.penerimaan)}</Num>
            <span style={{ fontSize: 12, color: T.mutedForeground }}>
              <b style={{ color: T.chart4, fontWeight: 600 }}>53%</b> telah disalurkan sebagai pengeluaran
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, flex: 1 }}>
            {[
              ["Pengeluaran", formatRupiah(D.pengeluaran), T.chart1],
              ["Saldo Kas & Bank", formatRupiah(D.saldo), T.chart2],
              ["Aset Wakaf", formatRupiah(D.aset), T.chart4],
              ["Menunggu Persetujuan", `${D.pending} transaksi`, T.foreground],
            ].map(([label, value, color]) => (
              <div key={label as string} style={{ borderRadius: 12, background: T.muted, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 11, color: T.mutedForeground }}>{label}</span>
                <span style={{ fontSize: 16, fontWeight: 400, letterSpacing: "-0.01em", color: color as string }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
        {/* kanan: kartu oranye arus kas */}
        <div
          style={{
            borderRadius: 24,
            background: `linear-gradient(135deg, ${T.cashHeroFrom}, ${T.cashHeroTo})`,
            padding: 20,
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            gap: 10,
            boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.25)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, color: "rgb(255 255 255 / 0.9)" }}>Surplus Arus Kas</span>
            <div style={{ display: "flex", gap: 8, fontSize: 11 }}>
              {["3B", "6B", "12B"].map((m, i) => (
                <span key={m} style={{ color: i === 2 ? "#fff" : "rgb(255 255 255 / 0.7)", fontWeight: i === 2 ? 600 : 400, borderBottom: i === 2 ? "2px solid #fff" : "none", paddingBottom: 1 }}>
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Num size={28} color="#fff">{formatRupiah(D.surplus)}</Num>
            <span style={{ background: "#fff", color: "#000", fontSize: 10.5, fontWeight: 600, borderRadius: 999, padding: "3px 8px", display: "inline-flex", gap: 3, alignItems: "center" }}>↗ 12,5% bln ini</span>
          </div>
          <CashAreaChart w={430} h={130} data={D.cashflow} />
          <div style={{ display: "flex", gap: 16, fontSize: 10.5, color: "rgb(255 255 255 / 0.8)" }}>
            <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
              <span style={{ width: 16, height: 2, borderRadius: 2, background: "oklch(0.92 0.17 95)" }} />
              Penerimaan
            </span>
            <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
              <span style={{ width: 16, height: 0, borderTop: "2px dashed #fff" }} />
              Pengeluaran
            </span>
          </div>
        </div>
      </div>
    </Card>
    {/* strip terbaru */}
    <Card style={{ padding: "10px 12px", display: "flex", alignItems: "center", flexShrink: 0 }}>
      <span style={{ fontSize: 12, color: T.mutedForeground, paddingRight: 16, borderRight: `1px solid ${T.border}` }}>Terbaru</span>
      {[
        ["TRX-2026-0112", "Wakaf uang tunai Hj. Siti", 25_000_000, "in"],
        ["TRX-2026-0111", "Pembelian tandon air masjid", 8_400_000, "out"],
        ["TRX-2026-0110", "Wakaf tanah wakaf Kel. Demaan", 450_000_000, "in"],
    ].map(([no, desc, amt, dir]) => {
      const inflow = dir === "in"
      return (
        <div key={no as string} style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 16px", borderRight: `1px solid ${T.border}`, flex: 1 }}>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              background: inflow ? "oklch(0.72 0.17 155 / 0.2)" : "oklch(0.63 0.23 35 / 0.15)",
              color: inflow ? T.chart4 : T.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15,
            }}
          >
            {inflow ? "↙" : "↗"}
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            <span style={{ fontSize: 10, color: T.mutedForeground }}>{no}</span>
            <span style={{ fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{desc}</span>
            <Money v={amt as number} tone={inflow ? "in" : "out"} />
          </span>
        </div>
      )
    })}
    </Card>
    {/* bottom bento */}
    <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16, flex: 1, minHeight: 0 }}>
      <Card style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <H size={14}>Komposisi Aset Wakaf</H>
        <span style={{ fontSize: 11.5, color: T.mutedForeground }}>Porsi nilai per jenis aset</span>
        <div style={{ display: "flex", gap: 10, flex: 1 }}>
          {[
            ["Tanah", 62],
            ["Bangunan", 24],
            ["Kendaraan", 8],
            ["Lainnya", 6],
          ].map(([label, share]) => {
            const h = share as number
            return (
              <div key={label as string} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
                <div style={{ width: "100%", flex: 1, borderRadius: 12, background: T.muted, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${h}%`, borderRadius: 12, background: `linear-gradient(180deg, oklch(0.63 0.23 35), oklch(0.58 0.23 30))`, color: "#fff", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 7 }}>
                    {h > 20 ? `${h}%` : null}
                  </div>
                </div>
                <span style={{ fontSize: 10.5, color: T.mutedForeground }}>{label}</span>
              </div>
            )
          })}
        </div>
      </Card>
      <Card style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <H size={14}>Menunggu Persetujuan</H>
        {[
          ["TRX-0113", "Operasional masjid", 3_200_000],
          ["TRX-0114", "Perawatan ambulans wakaf", 1_850_000],
          ["TRX-0115", "Honor ustadz program", 4_500_000],
        ].map(([no, desc, amt]) => (
          <div key={no as string} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", borderRadius: 10, background: T.muted }}>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 10, color: T.mutedForeground }}>{no}</span>
              <span style={{ fontSize: 12 }}>{desc}</span>
            </span>
            <Money v={amt as number} tone="out" />
          </div>
        ))}
      </Card>
    </div>
  </Shell>
)

/* ============ WAKIF ============ */
export const WakifMock: React.FC = () => (
  <Shell groups={NAV_GROUPS("/wakif")}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <H size={20}>Wakif</H>
        <span style={{ fontSize: 12.5, color: T.mutedForeground, fontFamily: T.font }}>Daftar pemberi wakaf</span>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <div style={{ height: 34, width: 200, borderRadius: 9, border: `1px solid ${T.input}`, background: T.card, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 12, color: T.mutedForeground }}>🔍 Cari wakif…</div>
        <Btn>+ Tambah Wakif</Btn>
      </div>
    </div>
    <Table
      cols={[
        { key: "nama", label: "Nama" },
        { key: "tipe", label: "Tipe" },
        { key: "kontribusi", label: "Total Kontribusi", align: "right" },
        { key: "waktu", label: "Wakaf Terakhir" },
      ]}
      rows={[
        [<b key="n">Hj. Siti Aminah</b>, <Badge tone="orange">Perorangan</Badge>, <Money key="m" v={125_000_000} tone="neutral" />, "02 Nov 2026"],
        [<b key="n">H. Ahmad Fauzi</b>, <Badge tone="orange">Perorangan</Badge>, <Money key="m" v={88_500_000} tone="neutral" />, "28 Okt 2026"],
        [<b key="n">Yayasan Nurul Huda</b>, <Badge tone="gray">Lembaga</Badge>, <Money key="m" v={310_000_000} tone="neutral" />, "21 Okt 2026"],
        [<b key="n">PT Berkah Kudus</b>, <Badge tone="gray">Lembaga</Badge>, <Money key="m" v={500_000_000} tone="neutral" />, "19 Sep 2026"],
        [<b key="n">Almarhum H. Sulaiman</b>, <Badge tone="orange">Perorangan</Badge>, <Money key="m" v={650_000_000} tone="neutral" />, "05 Agu 2026"],
      ]}
      highlightRow={0}
    />
  </Shell>
)

/* ============ FORM TRANSAKSI (penerimaan) ============ */
export const TransactionFormMock: React.FC<{ kind: "in" | "out" }> = ({ kind }) => (
  <Shell groups={NAV_GROUPS(kind === "in" ? "/penerimaan" : "/pengeluaran")}>
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <H size={20}>{kind === "in" ? "Tambah Penerimaan" : "Tambah Pengeluaran"}</H>
      <span style={{ fontSize: 12.5, color: T.mutedForeground, fontFamily: T.font }}>
        {kind === "in" ? "Catat dana wakaf yang masuk" : "Catat penyaluran dana wakaf"}
      </span>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
      <Card style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {[
          ["Tanggal", "08/11/2026", "date"],
          ["Nomor Referensi", "WKF-2026-0116", "text"],
          [kind === "in" ? "Wakif" : "Akun Sumber Dana", kind === "in" ? "Hj. Siti Aminah" : "Kas Bendahara", "select"],
          [kind === "in" ? "Akun Kas/Bank Tujuan" : "Akun Beban", kind === "in" ? "Bank Syariah — Operasional" : "Beban Operasional Masjid", "select"],
        ].map(([label, value, kindIcon]) => (
          <div key={label as string} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, fontFamily: T.font }}>{label}</span>
            <div
              style={{
                height: 38,
                borderRadius: 9,
                border: `1px solid ${T.input}`,
                background: T.card,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 12px",
                fontSize: 13,
                fontFamily: T.font,
              }}
            >
              {value}
              {kindIcon === "select" ? <span style={{ color: T.mutedForeground }}>▾</span> : null}
            </div>
          </div>
        ))}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 12.5, fontWeight: 500, fontFamily: T.font }}>Keterangan</span>
          <div style={{ height: 64, borderRadius: 9, border: `1px solid ${T.input}`, background: T.card, padding: 10, fontSize: 12.5, fontFamily: T.font, color: T.mutedForeground }}>
            {kind === "in" ? "Wakaf uang tunai untuk operasional…" : "Pembelian tandon air masjid Demaan…"}
          </div>
        </div>
      </Card>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Card style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 12, color: T.mutedForeground, fontFamily: T.font }}>Jumlah</span>
          <Num size={30}>{formatRupiah(kind === "in" ? 25_000_000 : 8_400_000)}</Num>
        </Card>
        {/* kartu preview jurnal otomatis */}
        <Card style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <H size={13}>Pratinjau Jurnal Otomatis</H>
            <Badge tone="green">Seimbang</Badge>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 12, fontFamily: T.font }}>
            {(kind === "in"
              ? [
                  ["1-1100 Bank Syariah", "25.000.000", "—", true],
                  ["4-1000 Pendapatan Wakaf Uang", "—", "25.000.000", false],
                ]
              : [
                  ["5-2000 Beban Operasional", "8.400.000", "—", true],
                  ["1-1100 Bank Syariah", "—", "8.400.000", false],
                ]
            ).map(([akun, d, k, hot]) => (
              <div
                key={akun as string}
                style={{
                  display: "flex",
                  padding: "9px 12px",
                  borderRadius: 8,
                  background: hot ? T.accent : "transparent",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontWeight: 500 }}>{akun}</span>
                <span style={{ display: "flex", gap: 18, fontVariantNumeric: "tabular-nums", color: d === "—" ? T.mutedForeground : T.foreground }}>
                  <span style={{ width: 90, textAlign: "right" }}>{d}</span>
                  <span style={{ width: 90, textAlign: "right" }}>{k}</span>
                </span>
              </div>
            ))}
          </div>
        </Card>
        <Btn style={{ justifyContent: "center", height: 42 }}>Simpan {kind === "in" ? "Penerimaan" : "Pengeluaran"}</Btn>
      </div>
    </div>
  </Shell>
)

/* ============ APPROVAL ============ */
export const ApprovalMock: React.FC = () => (
  <Shell groups={NAV_GROUPS("/persetujuan")}>
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <H size={20}>Persetujuan Transaksi</H>
      <span style={{ fontSize: 12.5, color: T.mutedForeground, fontFamily: T.font }}>3 transaksi menunggu persetujuan Anda</span>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
      {[
        ["TRX-2026-0113", "Operasional masjid Jami' Demaan", 3_200_000, "Bendahara", 0],
        ["TRX-2026-0114", "Perawatan ambulans wakaf", 1_850_000, "Bendahara", 1],
        ["TRX-2026-0115", "Honor ustadz program tahfiz", 4_500_000, "Bendahara", 2],
      ].map(([no, desc, amt, oleh, hl]) => (
        <Card key={no as string} pad={16} style={{ display: "flex", alignItems: "center", gap: 14, border: hl === 0 ? `2px solid ${T.ring}` : `1px solid ${T.border}` }}>
          <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontSize: 10.5, color: T.mutedForeground, fontFamily: T.font }}>{no}</span>
              <Badge tone="orange">Menunggu</Badge>
            </span>
            <span style={{ fontSize: 14, fontWeight: 500, fontFamily: T.font }}>{desc}</span>
            <span style={{ fontSize: 11, color: T.mutedForeground, fontFamily: T.font }}>Diajukan oleh {oleh} • 08 Nov 2026</span>
          </span>
          <Money v={amt as number} tone="out" />
          <span style={{ display: "flex", gap: 8 }}>
            <Btn small style={{ background: T.destructive, color: "#fff" }}>Tolak</Btn>
            <Btn small style={{ background: T.chart4 }}>✓ Setujui</Btn>
          </span>
        </Card>
      ))}
    </div>
  </Shell>
)

/* ============ ASSET LIST ============ */
export const AssetsMock: React.FC = () => (
  <Shell groups={NAV_GROUPS("/assets")}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <H size={20}>Aset Wakaf</H>
        <span style={{ fontSize: 12.5, color: T.mutedForeground, fontFamily: T.font }}>Kelola harta benda wakaf</span>
      </div>
      <Btn>+ Tambah Aset</Btn>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
      {[
        ["Tanah", 24, T.chart1],
        ["Bangunan", 9, T.chart2],
        ["Kendaraan", 3, T.chart4],
        ["Lainnya", 6, T.chart5],
      ].map(([label, count, color]) => (
        <Card key={label as string} pad={14} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 11.5, color: T.mutedForeground, fontFamily: T.font }}>{label}</span>
          <span style={{ fontSize: 24, fontWeight: 300, color: color as string, fontFamily: T.font }}>{count as number}</span>
          <span style={{ fontSize: 10.5, color: T.mutedForeground, fontFamily: T.font }}>unit aset</span>
        </Card>
      ))}
    </div>
    <Table
      cols={[
        { key: "kode", label: "Kode" },
        { key: "nama", label: "Nama Aset" },
        { key: "jenis", label: "Jenis" },
        { key: "lokasi", label: "Lokasi" },
        { key: "nilai", label: "Nilai", align: "right" },
        { key: "status", label: "Status" },
      ]}
      rows={[
        ["AST-001", <b key="b">Tanah Wakif Kel. Demaan</b>, "Tanah", "Kudus Kota", <Money key="m" v={450_000_000} tone="neutral" />, <Badge key="s" tone="green">Aktif</Badge>],
        ["AST-002", <b key="b">Bangunan TPQ Nurul Huda</b>, "Bangunan", "Demaan Wetan", <Money key="m" v={180_000_000} tone="neutral" />, <Badge key="s" tone="green">Aktif</Badge>],
        ["AST-003", <b key="b">Ambulans Wakaf</b>, "Kendaraan", "Kudus Kota", <Money key="m" v={220_000_000} tone="neutral" />, <Badge key="s" tone="orange">Perawatan</Badge>],
        ["AST-004", <b key="b">Tanah Makam Keramat</b>, "Tanah", "Keramat", <Money key="m" v={950_000_000} tone="neutral" />, <Badge key="s" tone="green">Aktif</Badge>],
      ]}
      highlightRow={0}
    />
  </Shell>
)

/* ============ ACCOUNTING (neraca saldo + jurnal) ============ */
export const AccountingMock: React.FC = () => (
  <Shell groups={NAV_GROUPS("/trial-balance")}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <H size={20}>Neraca Saldo</H>
        <span style={{ fontSize: 12.5, color: T.mutedForeground, fontFamily: T.font }}>Per 31 Oktober 2026</span>
      </div>
      <Badge tone="green">✓ Debit = Kredit</Badge>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, flex: 1, minHeight: 0 }}>
      <div style={{ overflow: "hidden" }}>
        <Table
          cols={[
            { key: "kode", label: "Kode", width: 0.6 },
            { key: "akun", label: "Akun" },
            { key: "d", label: "Debit", align: "right" },
            { key: "k", label: "Kredit", align: "right" },
          ]}
          rows={[
            ["1-1100", <b key="a">Kas & Bank</b>, "98.350.000", "—"],
            ["1-1200", <b key="a">Piutang Wakaf</b>, "12.500.000", "—"],
            ["1-2000", <b key="a">Aset Wakaf Kelolaan</b>, "12.740.000.000", "—"],
            ["2-1000", "Utang Operasional", "—", "8.750.000"],
            ["3-1000", "Dana Wajib Penerimaan", "—", "1.845.600.000"],
            ["4-1000", "Pendapatan Wakaf Uang", "—", "986.250.000"],
            ["5-2000", "Beban Operasional", "50.820.000", "—"],
          ].map((r, i) =>
            i === 0 ? [r[0], r[1], <b key="bd">{r[2]}</b>, <b key="bk">{r[3]}</b>] : r,
          )}
        />
      </div>
      {/* jurnal detail terbaru */}
      <Card style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <H size={14}>Jurnal Umum</H>
          <Badge tone="green">Posted</Badge>
        </div>
        <span style={{ fontSize: 11.5, color: T.mutedForeground, fontFamily: T.font }}>JRN-2026-0142 • 02 Nov 2026</span>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 12, fontFamily: T.font }}>
          {[
            ["D Kas & Bank", 25_000_000, 0],
            ["K Pendapatan Wakaf Uang", 0, 25_000_000],
          ].map(([label, d, k]) => (
            <div key={label as string} style={{ display: "flex", justifyContent: "space-between", padding: "9px 10px", borderRadius: 8, background: (d as number) > 0 ? T.accent : T.muted }}>
              <span style={{ fontWeight: 500, paddingLeft: (d as number) > 0 ? 0 : 18 }}>{label}</span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>
                {(d as number) > 0 ? `Dr ${(d as number).toLocaleString("id-ID")}` : `Cr ${(k as number).toLocaleString("id-ID")}`}
              </span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Spark w={170} h={44} points={[8, 12, 9, 16, 14, 18, 22, 25]} color={T.chart4} />
          <Spark w={170} h={44} points={[14, 12, 13, 10, 11, 9, 10, 8]} color={T.chart1} />
        </div>
      </Card>
    </div>
  </Shell>
)

/* ============ REPORTS ============ */
export const ReportsMock: React.FC = () => (
  <Shell groups={NAV_GROUPS("/reports/financial-position")}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <H size={20}>Laporan Posisi Keuangan</H>
        <span style={{ fontSize: 12.5, color: T.mutedForeground, fontFamily: T.font }}>PSAK 412 • Per 31 Oktober 2026</span>
      </div>
      <Btn variant="outline">🖨 Cetak</Btn>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
      {[
        ["Aset Wakaf Kelolaan", "12,74 M", T.chart1, "up"],
        ["Dana Wajib Penerimaan", "1,85 M", T.chart4, "up"],
        ["Saldo Kas & Bank", "98,35 jt", T.chart2, "up"],
      ].map(([label, value, color]) => (
        <Card key={label as string} pad={16} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 11.5, color: T.mutedForeground, fontFamily: T.font }}>{label}</span>
          <span style={{ fontSize: 26, fontWeight: 300, color: color as string, fontFamily: T.font, letterSpacing: "-0.02em" }}>{value}</span>
          <Spark w={150} h={36} points={[6, 9, 8, 12, 15, 14, 19, 22]} color={color as string} />
        </Card>
      ))}
    </div>
    {/* dua kolom: aset vs dana & beban */}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, flex: 1, minHeight: 0 }}>
      <Card style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <H size={14}>Pos Aset</H>
        {[
          ["Aset Wakaf — Tanah", "1.400.000.000"],
          ["Aset Wakaf — Bangunan", "920.000.000"],
          ["Aset Wakaf — Kendaraan", "220.000.000"],
          ["Kas & Bank", "98.350.000"],
          ["Piutang Wakaf", "12.500.000"],
        ].map(([l, v]) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, fontFamily: T.font, padding: "8px 10px", borderRadius: 8, background: T.muted }}>
            <span>{l}</span>
            <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{v}</span>
          </div>
        ))}
      </Card>
      <Card style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <H size={14}>Dana & Beban</H>
        {[
          ["Dana Wajib Penerimaan Wakaf", "1.845.600.000"],
          ["Pendapatan Wakaf Uang", "986.250.000"],
          ["Beban Operasional", "50.820.000"],
          ["Utang Operasional", "8.750.000"],
          ["Surplus Perioda Ini", "935.430.000"],
        ].map(([l, v], i) => (
          <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, fontFamily: T.font, padding: "8px 10px", borderRadius: 8, background: i === 4 ? T.accent : T.muted, fontWeight: i === 4 ? 600 : 400 }}>
            <span>{l}</span>
            <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{v}</span>
          </div>
        ))}
      </Card>
    </div>
  </Shell>
)

/* ============ ADMIN (audit trail) ============ */
export const AdminMock: React.FC = () => (
  <Shell groups={NAV_GROUPS("/audit-logs")}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <H size={20}>Audit Trail</H>
        <span style={{ fontSize: 12.5, color: T.mutedForeground, fontFamily: T.font }}>Jejak seluruh aktivitas sistem</span>
      </div>
      <div style={{ height: 34, width: 200, borderRadius: 9, border: `1px solid ${T.input}`, background: T.card, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 12, color: T.mutedForeground }}>🔍 Cari aktivitas…</div>
    </div>
    <Table
      cols={[
        { key: "waktu", label: "Waktu" },
        { key: "user", label: "Pengguna" },
        { key: "aksi", label: "Aksi" },
        { key: "objek", label: "Objek" },
        { key: "status", label: "Status" },
      ]}
      rows={[
        ["08 Nov 09:41", "Gadis (Bendahara)", <span key="a" style={{ fontWeight: 500 }}>Membuat penerimaan</span>, "TRX-2026-0116", <Badge key="s" tone="green">Berhasil</Badge>],
        ["08 Nov 09:12", "Ardi (Pemeriksa)", <span key="a" style={{ fontWeight: 500 }}>Menyetujui transaksi</span>, "TRX-2026-0112", <Badge key="s" tone="green">Berhasil</Badge>],
        ["07 Nov 16:30", "Admin", <span key="a" style={{ fontWeight: 500 }}>Menambah pengguna baru</span>, "USR-009", <Badge key="s" tone="green">Berhasil</Badge>],
        ["07 Nov 15:02", "Putri (Pengelola)", <span key="a" style={{ fontWeight: 500 }}>Memperbarui aset</span>, "AST-003", <Badge key="s" tone="green">Berhasil</Badge>],
        ["07 Nov 10:26", "Unknown", <span key="a" style={{ fontWeight: 500 }}>Percobaan login gagal</span>, "—", <Badge key="s" tone="red">Ditolak</Badge>],
      ]}
      highlightRow={4}
    />
    {/* strip users & settings */}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <Card pad={16} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <H size={13}>Pengguna & Peran</H>
        {[
          ["Admin Sistem", "admin"],
          ["Gadis Bendahara", "bendahara"],
          ["Putri Pengelola", "pengelola aset"],
          ["Ardi Pemeriksa", "pemeriksa"],
          ["Bapak Pimpinan", "pimpinan"],
        ].map(([u, r]) => (
          <div key={u} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, fontFamily: T.font }}>
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ width: 24, height: 24, borderRadius: 999, background: T.secondary, fontSize: 9.5, fontWeight: 700, color: T.mutedForeground, display: "flex", alignItems: "center", justifyContent: "center" }}>{(u as string).slice(0, 2).toUpperCase()}</span>
              {u}
            </span>
            <Badge tone="gray">{r}</Badge>
          </div>
        ))}
      </Card>
      <Card pad={16} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <H size={13}>Pengaturan</H>
        {[
          ["Mode Gelap", false],
          ["Notifikasi Persetujuan", true],
          ["Pratinjau Jurnal Otomatis", true],
        ].map(([label, on]) => (
          <div key={label as string} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, fontFamily: T.font }}>
            <span>{label}</span>
            <span
              style={{
                width: 36,
                height: 20,
                borderRadius: 999,
                background: on ? T.chart4 : T.input,
                position: "relative",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 2,
                  left: on ? 18 : 2,
                  width: 16,
                  height: 16,
                  borderRadius: 999,
                  background: "#fff",
                  boxShadow: "0 1px 2px oklch(0 0 0 / 0.2)",
                }}
              />
            </span>
          </div>
        ))}
      </Card>
    </div>
  </Shell>
)

/* ============ INTRO (title card) ============ */
export const IntroMock: React.FC = () => (
  <div style={{ width: "100%", height: "100%", background: T.background, position: "relative", overflow: "hidden", fontFamily: T.font, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div
      style={{
        position: "absolute",
        width: 700,
        height: 700,
        borderRadius: 999,
        background: `radial-gradient(circle, oklch(0.63 0.23 35 / 0.16), transparent 65%)`,
        top: -180,
        right: -180,
      }}
    />
    <div
      style={{
        position: "absolute",
        width: 500,
        height: 500,
        borderRadius: 999,
        background: `radial-gradient(circle, oklch(0.72 0.17 155 / 0.10), transparent 65%)`,
        bottom: -160,
        left: -120,
      }}
    />
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, maxWidth: 760 }}>
      <div
        style={{
          width: 84,
          height: 84,
          borderRadius: 22,
          background: `linear-gradient(135deg, ${T.cashHeroFrom}, ${T.cashHeroTo})`,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 800,
          fontSize: 38,
          boxShadow: "0 12px 32px oklch(0.63 0.23 35 / 0.35)",
        }}
      >
        B
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <h1 style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.02em", margin: 0, color: T.foreground }}>SIKW-BWI Kabupaten Kudus</h1>
        <p style={{ fontSize: 17, color: T.mutedForeground, margin: 0 }}>Sistem Informasi Keuangan Wakaf — Badan Wakaf Indonesia</p>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        {["Pencatatan", "Persetujuan", "Akuntansi PSAK 412", "Laporan", "Audit Trail"].map((c) => (
          <span
            key={c}
            style={{
              fontSize: 11.5,
              fontWeight: 500,
              padding: "6px 14px",
              borderRadius: 999,
              background: T.card,
              border: `1px solid ${T.border}`,
              color: T.mutedForeground,
            }}
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  </div>
)

/* ============ OUTRO ============ */
export const OutroMock: React.FC = () => (
  <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg, oklch(0.24 0.01 50), oklch(0.16 0.005 50))`, fontFamily: T.font, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
    <div style={{ width: 64, height: 64, borderRadius: 16, background: `linear-gradient(135deg, ${T.cashHeroFrom}, ${T.cashHeroTo})`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 28 }}>B</div>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <h2 style={{ fontSize: 30, fontWeight: 600, color: "#fff", margin: 0, letterSpacing: "-0.01em" }}>Amanah dikelola, transparan dilaporkan.</h2>
      <p style={{ fontSize: 14, color: "oklch(0.97 0 0 / 0.6)", margin: 0 }}>Badan Wakif Indonesia — Perwakilan Kabupaten Kudus</p>
    </div>
  </div>
)
