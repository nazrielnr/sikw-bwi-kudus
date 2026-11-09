import React from "react"
import type { Token } from "../data"
import { C, clamp, EASE, ramp, spring } from "../theme"

/**
 * Visual konsep per bab. Prinsip: satu contoh nyata yang dikerjakan (bukan deretan kartu),
 * diagram tumbuh satu bagian setiap kali bagian itu disebut narasi (timestamp TTS),
 * bentuk & warna diambil dari UI aplikasi sendiri.
 */

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "")
type Ctx = { lt: number; at: (w: string, fb: number) => number; k: (w: string, fb: number, d?: number) => number }

const rp = (v: number) => "Rp " + Math.round(v).toLocaleString("id-ID")
const INK = C.text
const GREY = "#b9b9c0"
/** teks dari abu-abu ke tinta, tanpa geser posisi */
const inkAt = (k: number) => `color-mix(in oklab, ${INK} ${Math.round(k * 100)}%, ${GREY})`
/** masuk dengan blur → tajam, tanpa translate */
const blurIn = (k: number): React.CSSProperties => ({ opacity: clamp(k * 1.4, 0, 1), filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined })

/* ---------------- objek aplikasi: slip transaksi (mirip kartu detail di app) ---------------- */

const Badge: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "4px 10px", borderRadius: 7, fontSize: 16, fontWeight: 560, color, background: `color-mix(in oklab, ${color} 14%, transparent)` }}>
    <span style={{ width: 7, height: 7, borderRadius: 9, background: color }} />
    {label}
  </span>
)

const Slip: React.FC<{ code: string; kind: string; title: string; amount: number; amountColor: string; meta: string; status?: { label: string; color: string }; width?: number; style?: React.CSSProperties }> = ({ code, kind, title, amount, amountColor, meta, status, width = 360, style }) => (
  <div style={{ width, padding: "20px 22px", borderRadius: 16, background: C.card, border: "1px solid rgba(24,24,27,.09)", boxShadow: "0 24px 40px -24px rgba(20,20,28,.14)", ...style }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontSize: 15, color: C.muted, fontWeight: 500 }}>{kind}</span>
      {status && <Badge {...status} />}
    </div>
    <div style={{ marginTop: 10, fontSize: 30, fontWeight: 640, letterSpacing: "-0.025em", color: amountColor, fontVariantNumeric: "tabular-nums" }}>{rp(amount)}</div>
    <div style={{ marginTop: 6, fontSize: 18, color: INK, fontWeight: 500 }}>{title}</div>
    <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", fontSize: 15, color: C.dim }}>
      <span>{code}</span>
      <span>{meta}</span>
    </div>
  </div>
)

/* ---------------- pola: perjalanan satu transaksi melewati stasiun ---------------- */

type Station = { label: string; kw: string; fb: number }
/** posisi kontinu 0..n-1 dari waktu stasiun disebut; perpindahan 0.7 s, ease kedua arah */
function travel(c: Ctx, st: Station[]) {
  let p = 0
  for (let i = 1; i < st.length; i++) p += EASE(clamp((c.lt - c.at(st[i].kw, st[i].fb) + 0.1) / 0.7, 0, 1))
  return p
}

type St = { label: string; color: string }
const Journey: React.FC<{ c: Ctx; stations: Station[]; slip: (p: number) => React.ReactNode; end?: (k: number) => React.ReactNode }> = ({ c, stations, slip, end }) => {
  const GAP = 330
  const p = travel(c, stations)
  const lineK = ramp(c.lt, -0.35, 0.45)
  const last = stations.length - 1
  // hasil akhir muncul SETELAH slip tiba di stasiun terakhir, di bawahnya (sebab → akibat)
  const endK = ramp(p, last - 0.05, last) * ramp(c.lt, c.at(stations[last].kw, stations[last].fb) + 0.55, c.at(stations[last].kw, stations[last].fb) + 1.05)
  const slipX = p * GAP
  const cx = last * GAP + 180 // tengah slip di stasiun terakhir
  return (
    <div style={{ position: "relative", width: GAP * last + 360, height: 600 }}>
      {/* rel */}
      <div style={{ position: "absolute", left: 180, top: 96, height: 2, width: GAP * last * lineK, background: "rgba(24,24,27,.12)" }} />
      <div style={{ position: "absolute", left: 180, top: 96, height: 2, width: GAP * p, background: C.gold }} />
      {stations.map((s, i) => {
        const reached = clamp(p - i + 1, 0, 1)
        const named = c.k(s.kw, s.fb, 0.4)
        return (
          <div key={i} style={{ position: "absolute", left: 180 + i * GAP - 150, top: 20, width: 300, textAlign: "center" }}>
            <div style={{ fontSize: 25, fontWeight: 560, letterSpacing: "-0.01em", color: i <= Math.round(p) ? inkAt(Math.max(named, reached)) : inkAt(named * 0.45), ...blurIn(Math.max(lineK, named)) }}>{s.label}</div>
            <div style={{ margin: "26px auto 0", width: 14, height: 14, borderRadius: 9, background: reached > 0.5 ? C.gold : C.bg, border: `2px solid ${reached > 0.5 ? C.gold : "rgba(24,24,27,.25)"}`, transform: `scale(${0.8 + 0.2 * spring(c.lt - c.at(s.kw, s.fb), 11, 0.5)})` }} />
          </div>
        )
      })}
      {/* objek yang berjalan: miring sedikit selama bergerak, rata saat berhenti */}
      <div style={{ position: "absolute", left: slipX, top: 150, transform: `rotate(${(p % 1 > 0.02 && p % 1 < 0.98 ? Math.sin((p % 1) * Math.PI) : 0) * -2.5}deg)`, ...blurIn(c.k(stations[0].kw, stations[0].fb, 0.5)) }}>{slip(p)}</div>
      {end && endK > 0 && (
        <>
          <div style={{ position: "absolute", left: cx - 1, top: 322, width: 2, height: 40 * EASE(clamp(endK * 2, 0, 1)), background: C.gold }} />
          <div style={{ position: "absolute", left: cx + 180 - 470, top: 362 }}>{end(clamp(endK * 1.6 - 0.4, 0, 1))}</div>
        </>
      )}
    </div>
  )
}

const statusIn = (p: number): St => (p < 1.5 ? { label: "Draft", color: C.muted } : p < 2.5 ? { label: "Disetujui", color: C.green } : { label: "Diposting", color: C.blue })
const statusOut = (p: number): St => (p < 1.5 ? { label: "Draft", color: C.muted } : p < 2.5 ? { label: "Disetujui", color: C.green } : { label: "Disalurkan", color: C.blue })

/** kartu hasil: tumbuh dari atas (dari garis penghubung) */
const EndCard: React.FC<{ k: number; title: string; children: React.ReactNode }> = ({ k, title, children }) => (
  <div style={{ width: 470, padding: "18px 22px", borderRadius: 16, background: C.card, border: "1px solid rgba(24,24,27,.09)", boxShadow: "0 24px 40px -24px rgba(20,20,28,.14)", transform: `scaleY(${0.85 + 0.15 * EASE(k)})`, transformOrigin: "50% 0", opacity: clamp(k * 2, 0, 1) }}>
    <div style={{ fontSize: 16, color: C.muted, fontWeight: 500 }}>{title}</div>
    <div style={{ opacity: ramp(k, 0.25, 0.8) }}>{children}</div>
  </div>
)

const Row: React.FC<{ a: React.ReactNode; b: React.ReactNode; c?: React.ReactNode; color?: string }> = ({ a, b, c, color }) => (
  <div style={{ marginTop: 12, display: "flex", alignItems: "baseline", gap: 14, fontSize: 21 }}>
    <span style={{ width: 70, color, fontWeight: 600 }}>{a}</span>
    <span style={{ flex: 1, color: INK }}>{b}</span>
    {c !== undefined && <span style={{ color: INK, fontVariantNumeric: "tabular-nums", fontWeight: 560 }}>{c}</span>}
  </div>
)

const FlowIn: React.FC<{ c: Ctx }> = ({ c }) => (
  <Journey
    c={c}
    stations={[
      { label: "Wakif memberi dana", kw: "wakif", fb: 1 },
      { label: "Bendahara mencatat", kw: "bendahara", fb: 1.8 },
      { label: "Pemeriksa menyetujui", kw: "pemeriksa", fb: 2.6 },
      { label: "Jurnal terbentuk", kw: "jurnal", fb: 4 },
    ]}
    slip={(p) => <Slip kind="Penerimaan" title="Wakaf uang tunai" amount={5_000_000} amountColor={C.green} code="TX-2026-0003" meta="Tuan Budi" status={p >= 0.6 ? statusIn(p) : undefined} />}
    end={(k) => (
      <EndCard k={k} title="Jurnal otomatis · JV-2026-0003">
        <Row a="Debit" b="Kas" c={rp(5_000_000)} color={C.green} />
        <Row a="Kredit" b="Pendapatan wakaf" c={rp(5_000_000)} color={C.blue} />
      </EndCard>
    )}
  />
)

const FlowOut: React.FC<{ c: Ctx }> = ({ c }) => (
  <Journey
    c={c}
    stations={[
      { label: "Kas wakaf", kw: "pengeluaran", fb: 0.3 },
      { label: "Tercatat", kw: "tercatat", fb: 2.4 },
      { label: "Disetujui", kw: "disetujui", fb: 3.2 },
      { label: "Sampai ke penerima", kw: "ditelusuri", fb: 4 },
    ]}
    slip={(p) => <Slip kind="Pengeluaran" title="Beasiswa anak yatim" amount={1_200_000} amountColor={C.red} code="TX-2026-0004" meta="Yayasan Al-Hidayah" status={p >= 0.6 ? statusOut(p) : undefined} />}
    end={(k) => (
      <EndCard k={k} title="Diterima oleh">
        <div style={{ marginTop: 6, fontSize: 26, fontWeight: 620, letterSpacing: "-0.02em", color: INK }}>Yayasan Al-Hidayah</div>
        <div style={{ marginTop: 8, fontSize: 18, color: C.muted }}>Dicatat Bendahara · disetujui Pemeriksa</div>
      </EndCard>
    )}
  />
)

/* ---------------- peran: sidebar aplikasi yang berganti isi ---------------- */

const MENU = ["Dashboard", "Persetujuan", "Penerimaan", "Pengeluaran", "Wakif", "Aset Wakaf", "Jurnal Umum", "Laporan Keuangan", "Audit Trail"]
const Roles: React.FC<{ c: Ctx }> = ({ c }) => {
  const roles = [
    { n: "Bendahara", d: "mencatat penerimaan dan pengeluaran", kw: "bendahara", fb: 1.6, on: [0, 2, 3, 4, 6, 7] },
    { n: "Pemeriksa", d: "menyetujui transaksi yang diajukan", kw: "pemeriksa", fb: 2.6, on: [0, 1, 2, 3, 6, 7, 8] },
    { n: "Pengelola Aset", d: "mengurus tanah, bangunan, dan aset lain", kw: "pengelola", fb: 3.6, on: [0, 5] },
    { n: "Pimpinan", d: "memantau laporan keuangan", kw: "pimpinan", fb: 4.6, on: [0, 1, 2, 3, 7] },
  ]
  let ri = -1
  roles.forEach((r, i) => { if (c.lt >= c.at(r.kw, r.fb) - 0.15) ri = i })
  const r = roles[Math.max(0, ri)]
  const sw = ri >= 0 ? ramp(c.lt, c.at(r.kw, r.fb) - 0.15, c.at(r.kw, r.fb) + 0.25) : 0
  const prev = ri > 0 ? roles[ri - 1] : null
  const intro = ramp(c.lt, -0.2, 0.5)
  return (
    <div style={{ display: "flex", gap: 90, alignItems: "flex-start", ...blurIn(intro) }}>
      <div style={{ width: 300, padding: "22px 14px", borderRadius: 18, background: C.bg2, border: "1px solid rgba(24,24,27,.08)" }}>
        <div style={{ padding: "0 10px 16px", fontSize: 15, color: C.dim }}>Menu yang terlihat</div>
        {MENU.map((m, i) => {
          const isOn = (rr: typeof r | null) => (rr ? rr.on.includes(i) : true)
          const a = ri < 0 ? 0.55 : (isOn(prev) ? 1 : 0.16) * (1 - sw) + (isOn(r) ? 1 : 0.16) * sw
          return (
            <div key={m} style={{ height: 42, display: "flex", alignItems: "center", gap: 12, padding: "0 12px", borderRadius: 10, fontSize: 18, color: INK, opacity: a, background: i === 0 ? "rgba(24,24,27,.06)" : undefined }}>
              <span style={{ width: 16, height: 16, borderRadius: 4, border: "1.6px solid currentColor", opacity: 0.7 }} />
              {m}
            </div>
          )
        })}
      </div>
      <div style={{ paddingTop: 70, width: 760 }}>
        <div style={{ fontSize: 24, color: C.muted }}>Masuk sebagai</div>
        <div style={{ position: "relative", height: 110, marginTop: 6, overflow: "hidden" }}>
          {[prev && sw < 1 ? { x: prev, y: -sw * 100, o: 1 - sw } : null, ri >= 0 ? { x: r, y: (1 - sw) * 100, o: sw } : null].map((s, i) =>
            s ? (
              <div key={i} style={{ position: "absolute", fontSize: 92, fontWeight: 650, letterSpacing: "-0.045em", color: INK, transform: `translateY(${s.y}px)`, opacity: s.o, filter: `blur(${Math.abs(s.y) / 14}px)` }}>{s.x.n}</div>
            ) : null,
          )}
        </div>
        <div style={{ marginTop: 18, fontSize: 30, color: C.muted, opacity: sw, filter: sw < 1 ? `blur(${(1 - sw) * 6}px)` : undefined }}>
          Tugasnya: <span style={{ color: C.goldInk }}>{r.d}</span>.
        </div>
      </div>
    </div>
  )
}

/* ---------------- dashboard: angka yang mendarat satu per satu ---------------- */

const Kpi: React.FC<{ c: Ctx }> = ({ c }) => {
  const rows = [
    { l: "Dana masuk", v: 178_000_000, kw: "masuk", fb: 2, col: C.green },
    { l: "Dana keluar", v: 21_200_000, kw: "keluar", fb: 3, col: C.red },
    { l: "Saldo kas & bank", v: 156_800_000, kw: "saldo", fb: 3.8, col: INK },
    { l: "Nilai aset wakaf", v: 680_500_000, kw: "aset", fb: 4.6, col: C.goldInk },
  ]
  return (
    <div style={{ width: 1100 }}>
      {rows.map((r, i) => {
        const t0 = c.at(r.kw, r.fb)
        const k = ramp(c.lt, t0 - 0.1, t0 + 0.3)
        const n = EASE(clamp((c.lt - t0) / 1.1, 0, 1))
        return (
          <div key={r.l} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "22px 0", borderBottom: `1px solid rgba(24,24,27,${0.04 + 0.06 * k})` }}>
            <span style={{ fontSize: 32, color: inkAt(k * 0.75), fontWeight: 500 }}>{r.l}</span>
            <span style={{ fontSize: 64, fontWeight: 640, letterSpacing: "-0.035em", color: r.col, fontVariantNumeric: "tabular-nums", ...blurIn(k) }}>{rp(r.v * n)}</span>
          </div>
        )
      })}
    </div>
  )
}

/* ---------------- wakif: satu data, terhubung ke banyak penerimaan ---------------- */

const Wakif: React.FC<{ c: Ctx }> = ({ c }) => {
  const k0 = ramp(c.lt, -0.1, 0.5)
  const save = ramp(c.lt, c.at("disimpan", 1.6) - 0.1, c.at("disimpan", 1.6) + 0.4)
  const tl = c.at("terhubung", 3)
  const tx = [
    { t: "Wakaf uang tunai", v: 5_000_000, d: "8 Nov 2026" },
    { t: "Wakaf pembangunan masjid", v: 12_500_000, d: "2 Okt 2026" },
    { t: "Wakaf pendidikan", v: 3_000_000, d: "14 Agu 2026" },
  ]
  return (
    <div style={{ position: "relative", width: 1240, height: 470 }}>
      <div style={{ position: "absolute", left: 0, top: 50, width: 440, padding: 30, borderRadius: 18, background: C.card, border: "1px solid rgba(24,24,27,.09)", ...blurIn(k0) }}>
        <div style={{ fontSize: 16, color: C.muted }}>Data wakif</div>
        <div style={{ marginTop: 8, fontSize: 40, fontWeight: 640, letterSpacing: "-0.03em", color: INK }}>Hj. Siti Aminah</div>
        <div style={{ marginTop: 22, display: "grid", gridTemplateColumns: "110px 1fr", rowGap: 12, fontSize: 19 }}>
          {[["NIK", "3319 0145 •••• 0002"], ["Telepon", "0812 3456 7890"], ["Alamat", "Jl. Sunan Kudus 12"]].map(([a, b]) => (
            <React.Fragment key={a}>
              <span style={{ color: C.dim }}>{a}</span>
              <span style={{ color: INK }}>{b}</span>
            </React.Fragment>
          ))}
        </div>
        <div style={{ marginTop: 24, height: 28, display: "flex", alignItems: "center", gap: 10, fontSize: 18, color: C.green, opacity: save }}>
          <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3.5 9.5 7.2 13 14.5 5" stroke={C.green} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${save} 1`} /></svg>
          Disimpan sekali
        </div>
      </div>
      <svg style={{ position: "absolute", left: 440, top: 0 }} width={240} height={470}>
        {tx.map((_, i) => {
          const k = EASE(ramp(c.lt, tl - 0.1 + i * 0.12, tl + 0.5 + i * 0.12))
          const y2 = 92 + i * 140
          return <path key={i} d={`M0 235 C 130 235, 110 ${y2}, 240 ${y2}`} stroke="rgba(230,180,90,.75)" strokeWidth={2} fill="none" pathLength={1} strokeDasharray={`${k} 1`} />
        })}
      </svg>
      {tx.map((x, i) => {
        const k = ramp(c.lt, tl + 0.3 + i * 0.12, tl + 0.75 + i * 0.12)
        return (
          <div key={x.t} style={{ position: "absolute", left: 690, top: 46 + i * 140, width: 520, padding: "18px 24px", borderRadius: 14, background: C.card, border: "1px solid rgba(24,24,27,.08)", display: "flex", justifyContent: "space-between", alignItems: "center", ...blurIn(k) }}>
            <div>
              <div style={{ fontSize: 15, color: C.muted }}>Penerimaan · {x.d}</div>
              <div style={{ marginTop: 4, fontSize: 21, color: INK, fontWeight: 520 }}>{x.t}</div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 620, color: C.green, fontVariantNumeric: "tabular-nums" }}>{rp(x.v)}</div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------------- status: satu transaksi, statusnya berganti ---------------- */

const Status: React.FC<{ c: Ctx }> = ({ c }) => {
  const st = [
    { l: "Draft", kw: "draft", fb: 1.7, col: C.muted, d: "Disimpan bendahara, belum diajukan" },
    { l: "Menunggu persetujuan", kw: "menunggu", fb: 2.4, col: "#f2b84b", d: "Masuk antrean pemeriksa" },
    { l: "Disetujui", kw: "disetujui", fb: 3.3, col: C.green, d: "Diverifikasi pemeriksa" },
    { l: "Diposting", kw: "diposting", fb: 4, col: C.blue, d: "Masuk jurnal dan laporan" },
  ]
  let si = -1
  st.forEach((s, i) => { if (c.lt >= c.at(s.kw, s.fb) - 0.12) si = i })
  const cur = st[Math.max(0, si)]
  const sw = si >= 0 ? ramp(c.lt, c.at(cur.kw, cur.fb) - 0.12, c.at(cur.kw, cur.fb) + 0.2) : 0
  const prev = si > 0 ? st[si - 1] : null
  return (
    <div style={{ display: "flex", gap: 80, alignItems: "center", ...blurIn(ramp(c.lt, -0.2, 0.5)) }}>
      <Slip kind="Penerimaan" title="Wakaf uang tunai" amount={5_000_000} amountColor={C.green} code="TX-2026-0003" meta="Tuan Budi" status={si >= 0 ? { label: cur.l, color: cur.col } : undefined} width={400} />
      <div style={{ width: 760 }}>
        <div style={{ fontSize: 24, color: C.muted }}>Status sekarang</div>
        <div style={{ position: "relative", height: 100, marginTop: 6, overflow: "hidden" }}>
          {[prev && sw < 1 ? { s: prev, y: -sw * 90, o: 1 - sw } : null, si >= 0 ? { s: cur, y: (1 - sw) * 90, o: sw } : null].map((x, i) =>
            x ? <div key={i} style={{ position: "absolute", fontSize: 76, fontWeight: 650, letterSpacing: "-0.04em", color: x.s.col, transform: `translateY(${x.y}px)`, opacity: x.o, filter: `blur(${Math.abs(x.y) / 12}px)`, whiteSpace: "nowrap" }}>{x.s.l}</div> : null,
          )}
        </div>
        <div style={{ marginTop: 26, display: "flex", gap: 0 }}>
          {st.map((s, i) => (
            <div key={s.l} style={{ flex: 1, paddingTop: 16, borderTop: `3px solid ${i <= si ? s.col : "rgba(24,24,27,.1)"}`, marginRight: 8 }}>
              <div style={{ fontSize: 18, fontWeight: 560, color: i <= si ? INK : GREY }}>{s.l}</div>
              <div style={{ marginTop: 6, fontSize: 15, color: i <= si ? C.muted : "#c4c4ca", lineHeight: 1.35 }}>{s.d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------------- aset: satu batang komposisi yang terbelah saat tiap jenis disebut ---------------- */

const Assets: React.FC<{ c: Ctx }> = ({ c }) => {
  const items = [
    { l: "Tanah", v: 400_000_000, kw: "tanah", fb: 1.2, col: "#e6b45a" },
    { l: "Bangunan", v: 150_000_000, kw: "bangunan", fb: 1.8, col: "#c9cbd3" },
    { l: "Kendaraan", v: 90_000_000, kw: "kendaraan", fb: 2.4, col: "#8a8c96" },
    { l: "Produktif", v: 40_500_000, kw: "produktif", fb: 3.1, col: "#4fcf7a" },
  ]
  const total = items.reduce((a, b) => a + b.v, 0)
  const W = 1150
  const ks = items.map((it) => EASE(ramp(c.lt, c.at(it.kw, it.fb) - 0.1, c.at(it.kw, it.fb) + 0.55)))
  const shown = items.reduce((a, it, i) => a + it.v * ks[i], 0)
  const tk = ramp(c.lt, c.at("nilai", 4.2) - 0.1, c.at("nilai", 4.2) + 0.4)
  let x = 0
  return (
    <div style={{ width: W, ...blurIn(ramp(c.lt, -0.2, 0.4)) }}>
      <div style={{ fontSize: 24, color: C.muted }}>Nilai aset wakaf tercatat</div>
      <div style={{ marginTop: 4, fontSize: 86, fontWeight: 650, letterSpacing: "-0.045em", color: tk > 0.5 ? C.goldInk : INK, fontVariantNumeric: "tabular-nums" }}>{rp(shown)}</div>
      <div style={{ position: "relative", marginTop: 34, height: 72, borderRadius: 14, background: "rgba(24,24,27,.05)", overflow: "hidden" }}>
        {items.map((it, i) => {
          const w = (it.v / total) * W * ks[i]
          const el = <div key={it.l} style={{ position: "absolute", left: x, top: 0, height: 72, width: Math.max(0, w - 4), background: it.col, borderRadius: 4 }} />
          x += (it.v / total) * W * ks[i]
          return el
        })}
      </div>
      <div style={{ position: "relative", marginTop: 18, height: 80 }}>
        {(() => {
          let acc = 0
          return items.map((it, i) => {
            const left = acc
            acc += (it.v / total) * W
            return (
              <div key={it.l} style={{ position: "absolute", left, width: Math.max(170, (it.v / total) * W), ...blurIn(ks[i]) }}>
                <div style={{ fontSize: 22, fontWeight: 600, color: INK }}>{it.l}</div>
                <div style={{ marginTop: 4, fontSize: 18, color: C.muted, fontVariantNumeric: "tabular-nums" }}>{rp(it.v)}</div>
              </div>
            )
          })
        })()}
      </div>
    </div>
  )
}

/* ---------------- pembukuan: akun T, debit = kredit ---------------- */

const Double: React.FC<{ c: Ctx }> = ({ c }) => {
  const kd = ramp(c.lt, c.at("debit", 2.2) - 0.1, c.at("debit", 2.2) + 0.4)
  const kk = ramp(c.lt, c.at("kredit", 3) - 0.1, c.at("kredit", 3) + 0.4)
  const ks = ramp(c.lt, c.at("seimbang", 4.4) - 0.1, c.at("seimbang", 4.4) + 0.4)
  const k0 = ramp(c.lt, c.at("berpasangan", 1) - 0.4, c.at("berpasangan", 1) + 0.3)
  const col = (title: string, k: number, acct: string, color: string) => (
    <div style={{ flex: 1, padding: "0 40px" }}>
      <div style={{ fontSize: 44, fontWeight: 640, letterSpacing: "-0.03em", color: inkAt(Math.max(0.35, k)) }}>{title}</div>
      <div style={{ marginTop: 34, display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 28, ...blurIn(k) }}>
        <span style={{ color: INK }}>{acct}</span>
        <span style={{ color, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{rp(5_000_000)}</span>
      </div>
      <div style={{ marginTop: 40, height: 1, background: "rgba(24,24,27,.14)" }} />
      <div style={{ marginTop: 3, height: 1, background: ks > 0.5 ? C.gold : "rgba(24,24,27,.14)" }} />
      <div style={{ marginTop: 16, display: "flex", justifyContent: "space-between", fontSize: 24, color: C.muted, opacity: k }}>
        <span>Total</span>
        <span style={{ color: ks > 0.5 ? C.goldInk : INK, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{rp(5_000_000 * k)}</span>
      </div>
    </div>
  )
  return (
    <div style={{ width: 1180, ...blurIn(k0) }}>
      <div style={{ fontSize: 22, color: C.muted, padding: "0 40px" }}>Wakaf uang tunai dari Tuan Budi, {rp(5_000_000)}</div>
      <div style={{ marginTop: 30, display: "flex", borderTop: "2px solid rgba(24,24,27,.18)", paddingTop: 30, position: "relative" }}>
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: -10, width: 2, background: "rgba(24,24,27,.18)" }} />
        {col("Debit", kd, "Kas", C.green)}
        {col("Kredit", kk, "Pendapatan wakaf", C.blue)}
      </div>
      <div style={{ marginTop: 44, textAlign: "center", fontSize: 40, fontWeight: 620, letterSpacing: "-0.02em", color: C.goldInk, ...blurIn(ks) }}>Seimbang</div>
    </div>
  )
}

/* ---------------- laporan: jurnal → lembar laporan tercetak ---------------- */

const Reports: React.FC<{ c: Ctx }> = ({ c }) => {
  const k0 = ramp(c.lt, c.at("jurnal", 0.4) - 0.2, c.at("jurnal", 0.4) + 0.4)
  const reps = [
    { l: "Laporan Posisi Keuangan", kw: "posisi", fb: 2 },
    { l: "Laporan Aktivitas", kw: "aktivitas", fb: 2.7 },
    { l: "Laporan Arus Kas", kw: "arus", fb: 3.4 },
    { l: "Rincian Aset Wakaf", kw: "rincian", fb: 4.1 },
  ]
  const jv = [["JV-2026-0003", "Kas", "5.000.000"], ["JV-2026-0003", "Pendapatan wakaf", "5.000.000"], ["JV-2026-0004", "Beban penyaluran", "1.200.000"], ["JV-2026-0004", "Kas", "1.200.000"], ["JV-2026-0005", "Tanah", "250.000.000"]]
  return (
    <div style={{ position: "relative", width: 1240, height: 520 }}>
      <div style={{ position: "absolute", left: 0, top: 40, width: 470, padding: "22px 24px", borderRadius: 16, background: C.card, border: "1px solid rgba(24,24,27,.09)", ...blurIn(k0) }}>
        <div style={{ fontSize: 22, fontWeight: 600, color: INK }}>Jurnal umum</div>
        {jv.map((r, i) => (
          <div key={i} style={{ marginTop: 12, display: "grid", gridTemplateColumns: "140px 1fr auto", fontSize: 17, color: C.muted, opacity: ramp(c.lt, 0.2 + i * 0.1, 0.5 + i * 0.1) }}>
            <span style={{ color: C.dim }}>{r[0]}</span>
            <span style={{ color: INK }}>{r[1]}</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{r[2]}</span>
          </div>
        ))}
      </div>
      {reps.map((r, i) => {
        const t0 = c.at(r.kw, r.fb)
        const k = EASE(ramp(c.lt, t0 - 0.15, t0 + 0.55))
        // lembar keluar dari jurnal lalu menumpuk ke kanan
        const x = 560 + i * 130
        const y = 30 + i * 26
        return (
          <div key={r.l} style={{ position: "absolute", left: 250 + (x - 250) * k, top: 120 + (y - 120) * k, width: 360, height: 440, borderRadius: 6, background: "#f4f2ee", boxShadow: "0 30px 50px -20px rgba(20,20,28,.14)", padding: "26px 26px", boxSizing: "border-box", opacity: clamp(k * 3, 0, 1), transform: `rotate(${(1 - k) * -6 + (i - 1.5) * 1.2}deg) scale(${0.8 + 0.2 * k})`, zIndex: i }}>
            <div style={{ fontSize: 12, color: "#8a857c" }}>BWI Kabupaten Kudus</div>
            <div style={{ marginTop: 6, fontSize: 21, fontWeight: 650, color: "#1b1a18", letterSpacing: "-0.015em", lineHeight: 1.2 }}>{r.l}</div>
            <div style={{ marginTop: 4, fontSize: 13, color: "#8a857c" }}>Per 8 November 2026</div>
            <div style={{ marginTop: 20, height: 1, background: "#d9d5cd" }} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => (
              <div key={j} style={{ marginTop: 13, display: "flex", justifyContent: "space-between" }}>
                <div style={{ height: 8, width: [150, 120, 170, 100, 140, 160, 110, 130][j], borderRadius: 4, background: "#dedad2" }} />
                <div style={{ height: 8, width: 60, borderRadius: 4, background: "#dedad2" }} />
              </div>
            ))}
            <div style={{ marginTop: 18, height: 1, background: "#1b1a18" }} />
            <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between" }}>
              <div style={{ height: 9, width: 80, borderRadius: 4, background: "#bdb8ae" }} />
              <div style={{ height: 9, width: 70, borderRadius: 4, background: "#bdb8ae" }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------------- audit: log yang menulis dirinya sendiri ---------------- */

const Audit: React.FC<{ c: Ctx }> = ({ c }) => {
  const cols = [
    { l: "Siapa", kw: "siapa", fb: 1.6 },
    { l: "Apa", kw: "apa", fb: 2.4 },
    { l: "Kapan", kw: "kapan", fb: 3.3 },
  ]
  const rows = [
    ["Administrator", "Mengubah peran pengguna", "14.40"],
    ["Pengelola Aset", "Menambah aset AST-2025-0006", "14.31"],
    ["Pemeriksa", "Menyetujui TX-2026-0003", "14.24"],
    ["Bendahara BWI", "Mencatat penerimaan TX-2026-0003", "14.02"],
  ]
  const ck = cols.map((x) => ramp(c.lt, c.at(x.kw, x.fb) - 0.1, c.at(x.kw, x.fb) + 0.3))
  // baris baru masuk dari atas, mendorong yang lama ke bawah
  const n = rows.length
  const arrivals = rows.map((_, i) => 0.3 + (n - 1 - i) * 0.8)
  const RH = 74
  return (
    <div style={{ width: 1180, ...blurIn(ramp(c.lt, -0.2, 0.4)) }}>
      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr 160px", padding: "0 6px 14px", borderBottom: "1px solid rgba(24,24,27,.14)" }}>
        {cols.map((x, i) => (
          <div key={x.l} style={{ fontSize: 30, fontWeight: 620, letterSpacing: "-0.02em", color: ck[i] > 0.5 ? C.goldInk : GREY }}>{x.l}</div>
        ))}
      </div>
      <div style={{ position: "relative", height: RH * n }}>
        {rows.map((r, i) => {
          const k = EASE(ramp(c.lt, arrivals[i], arrivals[i] + 0.45))
          const below = rows.filter((_, j) => j < i && c.lt >= arrivals[j]).length
          const y = (i - (n - 1 - below - 0)) * 0 + (i - rows.filter((_, j) => j < i && c.lt < arrivals[j]).length) * RH
          void below
          return (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: RH, display: "grid", gridTemplateColumns: "300px 1fr 160px", alignItems: "center", padding: "0 6px", borderBottom: "1px solid rgba(24,24,27,.07)", fontSize: 24, opacity: k, filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined }}>
              <span style={{ color: INK, background: `rgba(230,180,90,${0.08 * ck[0]})` }}>{r[0]}</span>
              <span style={{ color: C.muted, background: `rgba(230,180,90,${0.08 * ck[1]})` }}>{r[1]}</span>
              <span style={{ color: C.muted, fontVariantNumeric: "tabular-nums", background: `rgba(230,180,90,${0.08 * ck[2]})` }}>08 Nov · {r[2]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const KINDS: Record<string, React.FC<{ c: Ctx }>> = { roles: Roles, kpi: Kpi, wakif: Wakif, flowIn: FlowIn, flowOut: FlowOut, status: Status, assets: Assets, double: Double, reports: Reports, audit: Audit }

export const ConceptVisual: React.FC<{ kind: string; tokens: Token[]; lt: number }> = ({ kind, tokens, lt }) => {
  const at = (w: string, fb: number) => {
    const n = norm(w)
    const t = tokens.find((t) => norm(t.text).startsWith(n))
    return t ? t.s : fb
  }
  const c: Ctx = { lt, at, k: (w, fb, d = 0.55) => ramp(lt, at(w, fb) - 0.12, at(w, fb) - 0.12 + d) }
  const K = KINDS[kind]
  return K ? <K c={c} /> : null
}
